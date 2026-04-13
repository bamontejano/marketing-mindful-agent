import dotenv from 'dotenv';

dotenv.config();

async function testLLM() {
  console.log('🧪 Probando integración con Manus LLM...');
  console.log('API URL:', process.env.BUILT_IN_FORGE_API_URL);
  console.log('API KEY:', process.env.BUILT_IN_FORGE_API_KEY ? '✓ Configurada' : '✗ No configurada');

  if (!process.env.BUILT_IN_FORGE_API_URL || !process.env.BUILT_IN_FORGE_API_KEY) {
    console.error('❌ Error: Variables de entorno no configuradas');
    process.exit(1);
  }

  try {
    const response = await fetch(`${process.env.BUILT_IN_FORGE_API_URL}/llm/invoke`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.BUILT_IN_FORGE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant. Respond with valid JSON only.',
          },
          {
            role: 'user',
            content: 'Create a simple JSON object with a greeting message. Return only the JSON object.',
          },
        ],
      }),
    });

    console.log('Response status:', response.status);
    const data = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log('✅ LLM está funcionando correctamente');
    } else {
      console.error('❌ Error en la respuesta del LLM');
    }
  } catch (error) {
    console.error('❌ Error al conectar con LLM:', error.message);
  }
}

testLLM();
