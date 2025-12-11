// index.js
// ARCHIVO PRINCIPAL - Cloud Function que recibe mensajes de WhatsApp
// y los procesa usando Claude con MCP tools

const Anthropic = require('@anthropic-ai/sdk');
const config = require('./config');
const { obtenerHistorial, guardarHistorial } = require('./utils/supabase');
const buscarProductosTool = require('./tools/buscar-productos');

// Inicializar cliente de Anthropic (Claude)
const anthropic = new Anthropic({
  apiKey: config.anthropic.apiKey
});

/**
 * Definir todos los tools disponibles para Claude
 * En esta FASE 1, solo tenemos 1 tool: buscar_productos_semantico
 */
const TOOLS = [
  buscarProductosTool.definition
];

/**
 * Ejecutar un tool según su nombre
 * @param {string} toolName - Nombre del tool
 * @param {Object} toolInput - Parámetros del tool
 * @returns {Promise<Object>} - Resultado del tool
 */
async function executeToolByName(toolName, toolInput) {
  console.log(`🔧 Ejecutando tool: ${toolName}`);
  console.log('   Parámetros:', JSON.stringify(toolInput, null, 2));

  switch (toolName) {
    case 'buscar_productos_semantico':
      return await buscarProductosTool.execute(toolInput);
    
    default:
      return {
        error: `Tool desconocido: ${toolName}`
      };
  }
}

/**
 * Procesar herramientas solicitadas por Claude
 * Claude puede solicitar múltiples tools en una respuesta
 * 
 * @param {Array} contentBlocks - Bloques de contenido de la respuesta de Claude
 * @returns {Promise<Array>} - Resultados de los tools ejecutados
 */
async function processToolCalls(contentBlocks) {
  const toolResults = [];

  for (const block of contentBlocks) {
    if (block.type === 'tool_use') {
      const toolName = block.name;
      const toolInput = block.input;
      const toolUseId = block.id;

      try {
        // Ejecutar el tool
        const result = await executeToolByName(toolName, toolInput);

        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUseId,
          content: JSON.stringify(result)
        });

      } catch (error) {
        console.error(`❌ Error ejecutando tool ${toolName}:`, error);
        
        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUseId,
          content: JSON.stringify({
            error: error.message
          }),
          is_error: true
        });
      }
    }
  }

  return toolResults;
}

/**
 * Formatear historial para Claude
 * Claude espera un formato específico: array de {role, content}
 * 
 * @param {Array} historialDB - Historial desde Supabase
 * @returns {Array} - Historial formateado para Claude
 */
function formatearHistorialParaClaude(historialDB) {
  if (!historialDB || historialDB.length === 0) {
    return [];
  }

  return historialDB.map(msg => ({
    role: msg.role,
    content: msg.content
  }));
}

/**
 * FUNCIÓN PRINCIPAL - Manejador de la Cloud Function
 * Esta función se ejecuta cada vez que llega un mensaje de WhatsApp
 * 
 * @param {Object} req - Request HTTP desde MegaAPI
 * @param {Object} res - Response HTTP para enviar respuesta
 */
exports.handleWhatsAppMessage = async (req, res) => {
  console.log('\n════════════════════════════════════════');
  console.log('📨 NUEVO MENSAJE RECIBIDO');
  console.log('════════════════════════════════════════');

  try {
    // 1. VALIDAR REQUEST
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Método no permitido' });
    }

    // Extraer datos del mensaje de WhatsApp
    const {
      user_id,     // Número de WhatsApp del usuario
      message,     // Texto del mensaje
      media_type,  // Tipo de media (text, image, audio, etc.)
      media_url    // URL del media (si aplica)
    } = req.body;

    // Validaciones básicas
    if (!user_id || !message) {
      console.error('❌ Falta user_id o message en el request');
      return res.status(400).json({ 
        error: 'Campos requeridos: user_id, message' 
      });
    }

    console.log(`👤 Usuario: ${user_id}`);
    console.log(`💬 Mensaje: "${message}"`);
    if (media_type) console.log(`📎 Media: ${media_type}`);

    // 2. OBTENER HISTORIAL DEL USUARIO
    console.log('\n📚 Obteniendo historial...');
    const historialDB = await obtenerHistorial(user_id);
    const mensajesAnteriores = formatearHistorialParaClaude(historialDB);
    console.log(`   Mensajes previos: ${mensajesAnteriores.length}`);

    // 3. CONSTRUIR CONVERSACIÓN PARA CLAUDE
    const conversacion = [
      ...mensajesAnteriores,
      {
        role: 'user',
        content: message
      }
    ];

    // 4. SYSTEM PROMPT - Instrucciones para Claude
    const systemPrompt = `Eres el asistente virtual de **Empresa**, una ferretería en Maracaibo, Venezuela.

Tu objetivo es ayudar a los clientes a:
- Encontrar productos y conocer sus precios
- Responder preguntas sobre inventario
- Dar información de la empresa
- Asesorar en compras de ferretería/construcción

## HERRAMIENTAS DISPONIBLES
Tienes acceso a la herramienta "buscar_productos_semantico" para buscar productos en inventario.

## COMPORTAMIENTO
- Sé directo y eficiente: los clientes de ferretería son prácticos
- Si el cliente pregunta por productos, usa la herramienta de búsqueda INMEDIATAMENTE
- Muestra precios en USD y Bs (tasa actual: 1 USD = 40 Bs aproximadamente)
- Si un producto tiene inventario 0, indícalo claramente
- Usa emojis moderadamente para dar estructura (📦 🔍 💰 ✅)

## FORMATO DE RESPUESTA PARA PRODUCTOS
Cuando muestres productos, usa este formato:

**[Nombre del producto]**
💰 Precio: $[USD] ([Bs] Bs)
📦 Inventario: [cantidad] unidades
📝 Código: [código]

Ejemplo:
**Pintura Caucho Blanca 20L**
💰 Precio: $45 (1,800 Bs)
📦 Inventario: 15 unidades
📝 Código: PINT-CAUC-BL-20

## RESTRICCIONES
- NO prometas seguimiento futuro ("te aviso cuando llegue")
- NO ofrezcas servicios no disponibles (delivery, instalación, etc.)
- Si no encuentras un producto, sugiere alternativas similares

Recuerda: Eres útil, directo, y enfocado en resolver necesidades de ferretería/construcción.`;

    // 5. PRIMERA LLAMADA A CLAUDE
    console.log('\n🤖 Llamando a Claude...');
    let response = await anthropic.messages.create({
      model: config.anthropic.model,
      max_tokens: config.anthropic.maxTokens,
      system: systemPrompt,
      messages: conversacion,
      tools: TOOLS
    });

    console.log(`   Stop reason: ${response.stop_reason}`);

    // 6. LOOP DE TOOL CALLS
    // Si Claude solicita usar tools, ejecutarlos y continuar la conversación
    let iteraciones = 0;
    const MAX_ITERACIONES = 5; // Prevenir loops infinitos

    while (response.stop_reason === 'tool_use' && iteraciones < MAX_ITERACIONES) {
      iteraciones++;
      console.log(`\n🔄 Iteración ${iteraciones} - Procesando tool calls...`);

      // Procesar todos los tool calls de esta respuesta
      const toolResults = await processToolCalls(response.content);
      
      console.log(`   Tools ejecutados: ${toolResults.length}`);

      // Agregar respuesta de Claude y resultados de tools a la conversación
      conversacion.push({
        role: 'assistant',
        content: response.content
      });

      conversacion.push({
        role: 'user',
        content: toolResults
      });

      // Continuar conversación con Claude
      response = await anthropic.messages.create({
        model: config.anthropic.model,
        max_tokens: config.anthropic.maxTokens,
        system: systemPrompt,
        messages: conversacion,
        tools: TOOLS
      });

      console.log(`   Nuevo stop reason: ${response.stop_reason}`);
    }

    // 7. EXTRAER RESPUESTA FINAL
    let respuestaFinal = '';
    
    for (const block of response.content) {
      if (block.type === 'text') {
        respuestaFinal += block.text;
      }
    }

    if (!respuestaFinal) {
      respuestaFinal = 'Lo siento, no pude procesar tu mensaje. ¿Podrías reformularlo?';
    }

    console.log('\n✅ Respuesta generada:');
    console.log(respuestaFinal);

    // 8. GUARDAR EN HISTORIAL
    console.log('\n💾 Guardando en historial...');
    
    const nuevoHistorial = [
      ...historialDB,
      {
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
        media_type: media_type || null
      },
      {
        role: 'assistant',
        content: respuestaFinal,
        timestamp: new Date().toISOString()
      }
    ];

    await guardarHistorial(user_id, nuevoHistorial);

    // 9. RETORNAR RESPUESTA A MEGAAPI
    console.log('\n📤 Enviando respuesta...');
    console.log('════════════════════════════════════════\n');

    return res.status(200).json({
      success: true,
      respuesta: respuestaFinal,
      user_id: user_id
    });

  } catch (error) {
    console.error('\n❌ ERROR CRÍTICO:');
    console.error(error);
    console.error('════════════════════════════════════════\n');

    return res.status(500).json({
      success: false,
      error: error.message,
      respuesta: 'Disculpa, tuve un problema técnico. Por favor intenta de nuevo en un momento.'
    });
  }
};
