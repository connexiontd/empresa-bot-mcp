// config.js
// Este archivo carga las variables de entorno y las exporta para usarlas en todo el proyecto

// Cargar variables de entorno desde .env (solo en desarrollo local)
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

module.exports = {
  // Configuración de Anthropic (Claude)
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: 'claude-sonnet-4-5-20250929', // Claude Sonnet 4.5 (el más reciente)
    maxTokens: 4096
  },

  // Configuración de Supabase
  supabase: {
    url: process.env.SUPABASE_URL,
    serviceKey: process.env.SUPABASE_SERVICE_KEY
  },

  // Configuración de OpenAI (para embeddings)
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    embeddingModel: 'text-embedding-3-small'
  },

  // Configuración de búsqueda
  search: {
    defaultLimit: 5,          // Máximo de productos a retornar
    similarityThreshold: 0.5, // Umbral de similitud (0-1)
    onlyWithStock: true      // false = mostrar todos, true = solo con inventario
  },

  // Configuración del sistema de historial
  historial: {
    maxMessages: 20,          // Máximo de mensajes en contexto
    maxAge: 2 * 60 * 60 * 1000 // 2 horas en milisegundos
  }
};
