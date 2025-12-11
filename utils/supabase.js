// utils/supabase.js
const { createClient } = require('@supabase/supabase-js');
const config = require('../config');

const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceKey
);

/**
 * Generar embedding - EXACTAMENTE como Make (sin encoding_format)
 */
async function generarEmbedding(texto) {
  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.openai.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: texto
        // SIN encoding_format (como Make)
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.data[0].embedding;

  } catch (error) {
    console.error('❌ Error generando embedding:', error.message);
    throw error;
  }
}

/**
 * Buscar productos - EXACTAMENTE como Make
 */
async function buscarProductos(query, opciones = {}) {
  try {
    console.log(`🔍 Buscando: "${query}"`);
    
    const queryEmbedding = await generarEmbedding(query);

    // EXACTAMENTE como Make
    const body = {
      query_embedding: queryEmbedding,
      texto_exacto: "",
      limite: opciones.limite || 400,
      umbral_similitud: 0.5,
      solo_con_stock: opciones.soloConStock !== undefined ? opciones.soloConStock : true
    };

    const url = `${config.supabase.url}/rest/v1/rpc/buscar_productos_hibrido`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': config.supabase.serviceKey,
        'Authorization': `Bearer ${config.supabase.serviceKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Supabase error: ${errorText}`);
    }

    const data = await response.json();

    console.log(`✅ Encontrados: ${data.length} productos`);
    if (data.length > 0) {
      console.log(`   Top 3: ${data.slice(0, 3).map(p => p.descripcion).join(', ')}`);
    }
    
    return data;

  } catch (error) {
    console.error('❌ Error en buscarProductos:', error.message);
    return [];
  }
}

async function obtenerHistorial(userId) {
  try {
    const { data, error } = await supabase
      .from('conversaciones')
      .select('mensajes')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return data?.mensajes || [];

  } catch (error) {
    console.error('❌ Error en obtenerHistorial:', error.message);
    return [];
  }
}

async function guardarHistorial(userId, mensajes) {
  try {
    const ahora = Date.now();
    const mensajesFiltrados = mensajes.filter(msg => {
      const tiempoMensaje = new Date(msg.timestamp).getTime();
      return (ahora - tiempoMensaje) < config.historial.maxAge;
    });

    const mensajesLimitados = mensajesFiltrados.slice(-config.historial.maxMessages);

    const { error } = await supabase
      .from('conversaciones')
      .upsert({
        user_id: userId,
        mensajes: mensajesLimitados,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) {
      throw error;
    }

    console.log(`✅ Historial guardado (${mensajesLimitados.length} mensajes)`);

  } catch (error) {
    console.error('❌ Error en guardarHistorial:', error.message);
    throw error;
  }
}

module.exports = {
  supabase,
  generarEmbedding,
  buscarProductos,
  obtenerHistorial,
  guardarHistorial
};
