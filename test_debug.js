require('dotenv').config();

async function testDebug() {
  // Generar embedding
  const response1 = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input: 'pintura blanca'
    })
  });
  
  const data1 = await response1.json();
  const embedding = data1.data[0].embedding;
  
  console.log('✅ Embedding generado:', embedding.length, 'dimensiones\n');
  
  // Llamar función debug
  const body = {
    query_embedding: embedding,
    texto_exacto: "",
    limite: 400,
    umbral_similitud: 0.5,
    solo_con_stock: true
  };
  
  const url = `${process.env.SUPABASE_URL}/rest/v1/rpc/debug_busqueda`;
  
  const response2 = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': process.env.SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  
  const debugInfo = await response2.json();
  
  console.log('📊 DEBUG INFO:\n');
  console.log(JSON.stringify(debugInfo, null, 2));
}

testDebug();
