import dotenv from 'dotenv';

dotenv.config();

async function testLLM() {
  console.log('🧪 Probando integración con Manus LLM (v2)...');
  
  const forgeApiUrl = process.env.BUILT_IN_FORGE_API_URL || 'https://forge.manus.im';
  const forgeApiKey = process.env.BUILT_IN_FORGE_API_KEY;
  
  console.log('API URL:', forgeApiUrl);
  console.log('API KEY:', forgeApiKey ? '✓ Configurada' : '✗ No configurada');

  if (!forgeApiKey) {
    console.error('❌ Error: BUILT_IN_FORGE_API_KEY no configurada');
    process.exit(1);
  }

  try {
    const endpoint = `${forgeApiUrl.replace(/\/$/, '')}/v1/chat/completions`;
    console.log('Endpoint:', endpoint);
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${forgeApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant. Respond with valid JSON only.',
          },
          {
            role: 'user',
            content: 'Create a simple JSON object with a greeting message. Return only the JSON object with a "message" field.',
          },
        ],
        max_tokens: 1024,
      }),
    });

    console.log('Response status:', response.status);
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ LLM está funcionando correctamente');
      console.log('Respuesta:', data.choices?.[0]?.message?.content);
    } else {
      console.error('❌ Error en la respuesta del LLM');
      console.error('Error:', data);
    }
  } catch (error) {
    console.error('❌ Error al conectar con LLM:', error.message);
  }
}

testLLM();
