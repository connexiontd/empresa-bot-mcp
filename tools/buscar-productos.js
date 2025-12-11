// tools/buscar-productos.js
// Este archivo define el "tool" que Claude puede usar para buscar productos

const { buscarProductos } = require('../utils/supabase');

/**
 * Definición del tool MCP para Claude
 * Claude "lee" esta definición y sabe cómo usar la herramienta
 */
const toolDefinition = {
  name: "buscar_productos_semantico",
  description: `Busca productos en el inventario de Empresa usando búsqueda semántica inteligente.
  
  Ejemplos de uso:
  - "pintura blanca" → encuentra pinturas de color blanco
  - "cable 12 rojo" → encuentra cables calibre 12 de color rojo
  - "cemento" → encuentra productos de cemento
  
  La búsqueda es inteligente y encuentra productos relacionados incluso si no coinciden exactamente las palabras.`,
  
  input_schema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Términos de búsqueda extraídos del mensaje del usuario. Ej: 'pintura blanca', 'cable 12 AWG rojo'"
      }
    },
    required: ["query"]
  }
};

/**
 * Ejecutar la búsqueda de productos
 * Esta función se ejecuta cuando Claude decide usar este tool
 * 
 * @param {Object} params - Parámetros del tool
 * @param {string} params.query - Consulta de búsqueda
 * @returns {Promise<Object>} - Resultado del tool
 */
async function execute(params) {
  try {
    const { query } = params;

    // Validar parámetros
    if (!query || typeof query !== 'string') {
      return {
        error: "El parámetro 'query' es requerido y debe ser un string"
      };
    }

    // Buscar productos - IMPORTANTE: pasar soloConStock: false
    const productos = await buscarProductos(query, { 
      limite: 5,
      soloConStock: false  // Buscar TODOS los productos
    });

    // Si no se encontraron productos
    if (productos.length === 0) {
      return {
        productos: [],
        mensaje: `No se encontraron productos que coincidan con "${query}". Intenta con términos más generales.`
      };
    }

    // Formatear productos para Claude
    const productosFormateados = productos.map(p => ({
      uuid: p.uuid,
      codigo: p.codigo,
      producto: p.producto,
      descripcion: p.descripcion,
      precio_usd: p.precio_usd,
      precio_bs: p.precio_bs,
      inventario_total: p.stock_total || 0,
      categoria: p.categoria_principal,
      similitud: Math.round(p.similitud * 100)
    }));

    return {
      productos: productosFormateados,
      total_encontrados: productos.length,
      query_original: query
    };

  } catch (error) {
    console.error('❌ Error ejecutando tool buscar_productos:', error);
    return {
      error: `Error al buscar productos: ${error.message}`
    };
  }
}

module.exports = {
  definition: toolDefinition,
  execute
};
