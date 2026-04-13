/**
 * Prompts para los diferentes agentes de IA
 * Cada prompt está diseñado para generar contenido específico y de alta calidad
 */

export const agentPrompts = {
  /**
   * Helper to format refinement instructions
   */
  getRefinementInstructions: (refinementPrompt?: string) => 
    refinementPrompt ? `\nREPOSICIÓN/REFINAMIENTO: El usuario ha solicitado los siguientes cambios sobre la versión anterior: "${refinementPrompt}". Asegúrate de priorizar estas instrucciones mientras mantienes la calidad técnica.` : "",

  /**
   * Helper to format Tone context
   */
  getToneInstructions: (tone: string = "professional") => {
    const tones: Record<string, string> = {
      professional: "Tono: Profesional, clínico pero accesible, basado en evidencia.",
      empathetic: "Tono: Altamente empático, cálido, validador y compasivo.",
      inspirational: "Tono: Inspirador, energético, enfocado en el crecimiento y el futuro.",
      direct: "Tono: Directo, al grano, pragmático y enfocado en soluciones rápidas.",
    };
    return tones[tone] || tones.professional;
  },

  /**
   * Agente Estratega: Crea planes de marketing completos
   */
  strategy: (segmentName: string, painPoints: string[], keyMessages: string[], psychologyBasis: string, tone?: string, refinementPrompt?: string) => `
Eres un estratega de marketing especializado en psicología, bienestar y mindfulness. Tu tarea es crear un plan de marketing completo para Mindful30, una aplicación de bienestar emocional basada en retos de 30 días con microtareas diarias.

SEGMENTO OBJETIVO: ${segmentName}
${agentPrompts.getToneInstructions(tone)}
${agentPrompts.getRefinementInstructions(refinementPrompt)}

PUNTOS DE DOLOR DEL SEGMENTO:
${painPoints.map((p) => `- ${p}`).join("\n")}

MENSAJES CLAVE:
${keyMessages.map((m) => `- ${m}`).join("\n")}

FUNDAMENTO PSICOLÓGICO:
${psychologyBasis}

Tu tarea es crear un plan estratégico completo que incluya:
1. Propuesta de Valor Refinada (2-3 párrafos)
2. 5 Mensajes Clave basados en TCC/mindfulness
3. 5 Objeciones Comunes con argumentos de venta psicológicamente fundamentados
4. Canales de Prospección Prioritarios
5. Timeline de 90 Días

Devuelve el plan en formato JSON:
{
  "valueProposition": "...",
  "keyMessages": ["...", "..."],
  "commonObjections": [{"objection": "...", "argument": "...", "psychologyBasis": "..."}],
  "prospectingChannels": ["...", "..."],
  "timeline": {"month1": [], "month2": [], "month3": []}
}
`,

  /**
   * Agente de Contenido Social
   */
  socialContent: (
    platform: "instagram" | "linkedin" | "twitter",
    segmentName: string,
    painPoints: string[],
    keyMessages: string[],
    strategyContext?: string,
    tone?: string,
    refinementPrompt?: string
  ) => `
Eres un especialista en marketing de contenido. Crea 5 posts para ${platform} dirigidos a ${segmentName}.
${agentPrompts.getToneInstructions(tone)}
${agentPrompts.getRefinementInstructions(refinementPrompt)}

${strategyContext ? `ESTRATEGIA PREVIA (Úsala para alinear los mensajes):\n${strategyContext}` : ""}

CONTEXTO DEL SEGMENTO:
Puntos de dolor: ${painPoints.join(", ")}
Tono de la plataforma: ${platform === "instagram" ? "Visual, emojis, hashtags" : platform === "linkedin" ? "Profesional, insights, valor" : "Breve (280 caracteres), directo"}

Devuelve JSON:
{
  "posts": [{"copy": "...", "hashtags": [], "cta": "...", "imagePrompt": "...", "platform": "${platform}"}]
}
`,

  /**
   * Agente de Email Marketing
   */
  emailSequence: (
    segmentName: string,
    painPoints: string[],
    keyMessages: string[],
    strategyContext?: string,
    tone?: string,
    refinementPrompt?: string
  ) => `
Eres un especialista en email marketing. Crea una secuencia de 4 correos para ${segmentName}.
${agentPrompts.getToneInstructions(tone)}
${agentPrompts.getRefinementInstructions(refinementPrompt)}

${strategyContext ? `ESTRATEGIA PREVIA (Alinea los correos aquí):\n${strategyContext}` : ""}

1. Bienvenida (Validación)
2. Nurturing 1 (Insight TCC)
3. Nurturing 2 (Caso de éxito)
4. Conversión (Cierre suave)

Devuelve JSON:
{
  "emails": [{"type": "...", "subject": "...", "body": "...", "cta": "...", "ctaUrl": "..."}]
}
`,

  /**
   * Agente de Prospección
   */
  prospecting: (segmentName: string, channels: string[], tone?: string, refinementPrompt?: string) => `
Eres un especialista en prospección. Genera una lista de 15-20 canales específicos para ${segmentName}.
${agentPrompts.getToneInstructions(tone)}
${agentPrompts.getRefinementInstructions(refinementPrompt)}

Devuelve JSON:
{
  "channels": [{"name": "...", "platform": "...", "audienceSize": "...", "entryStrategy": "...", "outreachMessage": "..."}]
}
`,

  /**
   * NUEVO: Agente de Guiones de Video (Reels/TikTok)
   */
  videoScript: (segmentName: string, painPoints: string[], tone?: string, refinementPrompt?: string) => `
Eres un creador de contenido viral para psicólogos. Escribe 3 guiones para Reels/TikTok (15-60 seg) para ${segmentName}.
${agentPrompts.getToneInstructions(tone)}
${agentPrompts.getRefinementInstructions(refinementPrompt)}

Estructura: Gancho (Hook), Cuerpo (Insight), Cierre (CTA).

Devuelve JSON:
{
  "scripts": [{"title": "...", "hook": "...", "body": "...", "cta": "...", "visualInstructions": "..."}]
}
`,

  /**
   * NUEVO: Agente de Respuesta a Comentarios
   */
  commentReply: (commentText: string, tone?: string) => `
Eres un Community Manager empático para una app de salud mental. Responde a este comentario del usuario: "${commentText}".
${agentPrompts.getToneInstructions(tone)}

La respuesta debe ser validadora, breve y profesional.

Devuelve JSON:
{
  "reply": "..."
}
`,

  /**
   * Agente de Generación de Imágenes
   */
  imageGeneration: (postCopy: string, segmentName: string, platform: string) => `
Create a high-quality, professional image prompt in English for ${platform}.
CONTENT: "${postCopy}"
TARGET: ${segmentName}
STYLE: Minimalist, wellness-focused, warm colors, clean composition.
Return ONLY the prompt in English.
`
};
