require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function generarEmbedding(texto) {
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input: texto,
      encoding_format: 'float'
    })
  });
  
  const data = await response.json();
  return data.data[0].embedding;
}

async function testBusqueda() {
  console.log('🧪 Generando embedding de "pintura blanca"...');
  const embedding = await generarEmbedding('pintura blanca');
  const embeddingString = `[${embedding.join(',')}]`;
  
  console.log('📤 Llamando a Supabase RPC...');
  console.log('   Umbral: 0.3 (menos estricto)');
  console.log('   Solo con stock: false');
  
  const { data, error } = await supabase.rpc('buscar_productos_hibrido', {
    query_embedding: embeddingString,
    texto_exacto: 'pintura blanca',
    limite: 10,
    umbral_similitud: 0.3,  // MÁS BAJO
    solo_con_stock: false
  });
  
  if (error) {
    console.error('❌ Error:', error);
  } else {
    console.log(`✅ Encontrados: ${data.length} productos`);
    if (data.length > 0) {
      console.log('\n📦 Primeros resultados:');
      data.slice(0, 3).forEach(p => {
        console.log(`   - ${p.producto} | Similitud: ${(p.similarity * 100).toFixed(1)}%`);
      });
    }
  }
}

testBusqueda();
