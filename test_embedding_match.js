require('dotenv').config();

async function compararEmbeddings() {
  const texto = "pintura blanca";
  
  console.log('🧪 Generando embedding para:', texto);
  console.log('');
  
  // Intentar SIN encoding_format (como Make)
  const response1 = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input: texto
      // SIN encoding_format
    })
  });
  
  const data1 = await response1.json();
  const embedding1 = data1.data[0].embedding;
  
  console.log('📊 Embedding SIN encoding_format:');
  console.log('   Dimensiones:', embedding1.length);
  console.log('   Primeros 10:', embedding1.slice(0, 10));
  console.log('   Tipo:', typeof embedding1[0]);
  console.log('');
  
  // Ahora CON encoding_format
  const response2 = await fetch('https://api.openai.com/v1/embeddings', {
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
  
  const data2 = await response2.json();
  const embedding2 = data2.data[0].embedding;
  
  console.log('📊 Embedding CON encoding_format:');
  console.log('   Dimensiones:', embedding2.length);
  console.log('   Primeros 10:', embedding2.slice(0, 10));
  console.log('   Tipo:', typeof embedding2[0]);
  console.log('');
  
  // Comparar si son iguales
  const sonIguales = embedding1.every((val, idx) => val === embedding2[idx]);
  console.log('✅ ¿Son idénticos?', sonIguales);
  console.log('');
  
  // Usar el embedding para buscar (SIN encoding_format como Make)
  const body = {
    query_embedding: embedding1,  // Sin encoding_format
    texto_exacto: "",
    limite: 400,
    umbral_similitud: 0.5,
    solo_con_stock: true
  };
  
  console.log('🔍 Llamando a Supabase...');
  const response3 = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/rpc/buscar_productos_hibrido`,
    {
      method: 'POST',
      headers: {
        'apikey': process.env.SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );
  
  const productos = await response3.json();
  
  console.log(`✅ Productos encontrados: ${productos.length}`);
  if (productos.length > 0) {
    console.log('   Top 3:');
    productos.slice(0, 3).forEach(p => {
      console.log(`   - ${p.descripcion} | $${p.precio_usd}`);
    });
  }
}

compararEmbeddings();
