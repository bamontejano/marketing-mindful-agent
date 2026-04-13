import dotenv from 'dotenv';

dotenv.config();

// Simular la llamada al agente de estrategia
async function testAgentDirect() {
  console.log('🧪 Probando agente de estrategia directamente...');

  const forgeApiUrl = process.env.BUILT_IN_FORGE_API_URL || 'https://forge.manus.im';
  const forgeApiKey = process.env.BUILT_IN_FORGE_API_KEY;

  if (!forgeApiKey) {
    console.error('❌ Error: BUILT_IN_FORGE_API_KEY no configurada');
    process.exit(1);
  }

  try {
    // Simular el prompt del agente estratega
    const segmentName = 'Bienestar General';
    const painPoints = [
      'Estrés diario',
      'Ansiedad generalizada',
      'Falta de motivación',
      'Problemas de sueño',
      'Baja autoestima',
    ];
    const keyMessages = [
      'Solo 10 minutos al día',
      'Basado en TCC y mindfulness',
      'Resultados comprobados',
      'Comunidad de apoyo',
    ];
    const psychologyBasis = 'Terapia Cognitivo-Conductual (TCC) + Mindfulness';

    const prompt = `
Eres un estratega de marketing especializado en psicología, bienestar y mindfulness. Tu tarea es crear un plan de marketing completo para Mindful30, una aplicación de bienestar emocional basada en retos de 30 días con microtareas diarias.

SEGMENTO OBJETIVO: ${segmentName}

PUNTOS DE DOLOR DEL SEGMENTO:
${painPoints.map((p) => `- ${p}`).join("\n")}

MENSAJES CLAVE:
${keyMessages.map((m) => `- ${m}`).join("\n")}

FUNDAMENTO PSICOLÓGICO:
${psychologyBasis}

Tu tarea es crear un plan estratégico completo que incluya:

1. **Propuesta de Valor Refinada** (2-3 párrafos): Una propuesta clara y emotiva que hable directamente a los puntos de dolor del segmento.

2. **5 Mensajes Clave** basados en TCC/mindfulness que resuenen con este segmento.

3. **5 Objeciones Comunes** que este segmento podría tener, con argumentos de venta psicológicamente fundamentados que citen explícitamente principios de TCC o mindfulness.

4. **Canales de Prospección Prioritarios** (5-7 canales específicos donde encontrar a este segmento).

5. **Timeline de 90 Días** con hitos y acciones específicas.

Asegúrate de que:
- Cada argumento cite explícitamente principios de TCC (reestructuración cognitiva, exposición gradual, etc.) o mindfulness (aceptación, presencia, no-juzgar, etc.)
- El tono sea compasivo y validador, no juzgador
- Los argumentos se basen en la evidencia científica
- El plan sea práctico y ejecutable

Devuelve el plan en formato JSON con esta estructura:
{
  "valueProposition": "...",
  "keyMessages": ["...", "..."],
  "commonObjections": [
    {
      "objection": "...",
      "argument": "...",
      "psychologyBasis": "..."
    }
  ],
  "prospectingChannels": ["...", "..."],
  "timeline": {
    "month1": "...",
    "month2": "...",
    "month3": "..."
  }
}`;

    const endpoint = `${forgeApiUrl.replace(/\/$/, '')}/v1/chat/completions`;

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
            content: 'You are a marketing strategist specializing in psychology, wellness, and mindfulness. Respond only with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 4096,
      }),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error:', errorText);
      return;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      console.error('❌ No content in response');
      return;
    }

    console.log('✅ Respuesta recibida del LLM');
    console.log('Contenido (primeros 500 caracteres):');
    console.log(content.substring(0, 500));

    // Intentar parsear como JSON
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const json = JSON.parse(jsonMatch[0]);
        console.log('✅ JSON parseado correctamente');
        console.log('Estructura:', Object.keys(json));
      } else {
        console.warn('⚠️ No se encontró JSON en la respuesta');
      }
    } catch (parseError) {
      console.error('❌ Error al parsear JSON:', parseError.message);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAgentDirect();
