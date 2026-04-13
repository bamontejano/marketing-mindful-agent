import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM, parseLLMJson } from "../_core/llm";
import { generateImage } from "../_core/imageGeneration";
import { notifyOwner } from "../_core/notification";
import { persistRemoteImage } from "../_core/storage";
import {
  getSegmentById,
  createGeneration,
  createNotification,
  getLatestStrategyForSegment,
} from "../db-helpers";
import { agentPrompts } from "../agent-prompts";

const mutationInputSchema = z.object({
  segmentId: z.number(),
  tone: z.string().optional().default("professional"),
  parentId: z.number().optional(),
  refinementPrompt: z.string().optional(),
});

/**
 * Router para los agentes de IA
 */
export const agentsRouter = router({
  /**
   * Agente Estratega: Genera un plan de marketing completo
   */
  strategy: protectedProcedure
    .input(mutationInputSchema)
    .mutation(async ({ input, ctx }) => {
      const segment = await getSegmentById(input.segmentId);
      if (!segment) throw new Error("Segmento no encontrado");

      const prompt = agentPrompts.strategy(
        segment.name,
        (segment.painPoints as string[]) || [],
        (segment.keyMessages as string[]) || [],
        segment.psychologyBasis || "",
        input.tone,
        input.refinementPrompt
      );

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a marketing strategist. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const content = parseLLMJson(responseText);

      const generation = await createGeneration({
        userId: ctx.user.id,
        segmentId: input.segmentId,
        parentId: input.parentId,
        tone: input.tone,
        agentType: "strategy",
        generationType: "strategy_plan",
        title: input.refinementPrompt ? `Estrategia (Refinada) - ${segment.name}` : `Plan Estratégico - ${segment.name}`,
        content: JSON.stringify(content),
        metadata: { segmentName: segment.name },
        status: "completed",
      });

      await notifyOwner({ title: `✅ Plan Estratégico: ${segment.name}`, content: `Se ha generado/refinado un plan estratégico.` });
      await createNotification({ userId: ctx.user.id, title: `Estrategia Lista`, content: `Tu estrategia para ${segment.name} está lista.`, type: "strategy_complete" });

      return { success: true, id: (generation as any)[0].insertId, content, segmentName: segment.name };
    }),

  /**
   * Agente de Contenido Social: Genera posts para redes sociales
   */
  socialContent: protectedProcedure
    .input(mutationInputSchema.extend({ platform: z.enum(["instagram", "linkedin", "twitter"]) }))
    .mutation(async ({ input, ctx }) => {
      const segment = await getSegmentById(input.segmentId);
      if (!segment) throw new Error("Segmento no encontrado");

      const strategy = await getLatestStrategyForSegment(input.segmentId);
      const strategyContext = strategy ? (typeof strategy.content === 'string' ? strategy.content : JSON.stringify(strategy.content)) : undefined;

      const prompt = agentPrompts.socialContent(
        input.platform,
        segment.name,
        (segment.painPoints as string[]) || [],
        (segment.keyMessages as string[]) || [],
        strategyContext,
        input.tone,
        input.refinementPrompt
      );

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a social content specialist. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const postsData = parseLLMJson(responseText);
      const posts = postsData.posts || [];

      const postsWithImages = await Promise.all(
        posts.map(async (post: any) => {
          try {
            const imagePrompt = agentPrompts.imageGeneration(post.copy, segment.name, input.platform);
            const imageResponse = await generateImage({ prompt: imagePrompt });
            
            // Persistir imagen en nuestro "S3"
            const storageResult = await persistRemoteImage(imageResponse.url, `social_${segment.name.replace(/\s+/g, '_')}`);

            return { 
              ...post, 
              imageUrl: storageResult.url, 
              s3Key: storageResult.key 
            };
          } catch (error) {
            console.error("Error generating/storing image:", error);
            return { ...post, imageUrl: null };
          }
        })
      );

      const generation = await createGeneration({
        userId: ctx.user.id,
        segmentId: input.segmentId,
        parentId: input.parentId,
        tone: input.tone,
        agentType: "content_social",
        generationType: `posts_${input.platform}`,
        title: `Posts ${input.platform} - ${segment.name}`,
        content: JSON.stringify(postsWithImages),
        metadata: { 
          platform: input.platform,
          s3Keys: postsWithImages.map(p => p.s3Key).filter(Boolean)
        },
        status: "completed",
      });

      await createNotification({ userId: ctx.user.id, title: "Posts Listos", content: `Posts de ${input.platform} para ${segment.name} generados.`, type: "content_batch_complete" });

      return { success: true, id: (generation as any)[0].insertId, posts: postsWithImages, segmentName: segment.name, platform: input.platform };
    }),

  /**
   * Agente de Email Marketing: Genera secuencia de correos
   */
  emailSequence: protectedProcedure
    .input(mutationInputSchema)
    .mutation(async ({ input, ctx }) => {
      const segment = await getSegmentById(input.segmentId);
      if (!segment) throw new Error("Segmento no encontrado");

      const strategy = await getLatestStrategyForSegment(input.segmentId);
      const strategyContext = strategy ? (typeof strategy.content === 'string' ? strategy.content : JSON.stringify(strategy.content)) : undefined;

      const prompt = agentPrompts.emailSequence(
        segment.name,
        (segment.painPoints as string[]) || [],
        (segment.keyMessages as string[]) || [],
        strategyContext,
        input.tone,
        input.refinementPrompt
      );

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an email specialist. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const emailsData = parseLLMJson(responseText);
      const emails = emailsData.emails || [];

      const generation = await createGeneration({
        userId: ctx.user.id,
        segmentId: input.segmentId,
        parentId: input.parentId,
        tone: input.tone,
        agentType: "email",
        generationType: "email_sequence",
        title: `Emails - ${segment.name}`,
        content: JSON.stringify(emails),
        metadata: { segmentName: segment.name },
        status: "completed",
      });

      await createNotification({ userId: ctx.user.id, title: "Emails Listos", content: `Emails para ${segment.name} generados.`, type: "email_sequence_complete" });

      return { success: true, id: (generation as any)[0].insertId, emails, segmentName: segment.name };
    }),

  /**
   * Agente de Prospección: Genera lista de canales y mensajes
   */
  prospecting: protectedProcedure
    .input(mutationInputSchema)
    .mutation(async ({ input, ctx }) => {
      const segment = await getSegmentById(input.segmentId);
      if (!segment) throw new Error("Segmento no encontrado");

      const prompt = agentPrompts.prospecting(
        segment.name,
        ((segment.targetChannels as string[]) || []),
        input.tone,
        input.refinementPrompt
      );

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a prospecting specialist. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const prospectingData = parseLLMJson(responseText);
      const prospectingChannels = prospectingData.channels || [];

      const generation = await createGeneration({
        userId: ctx.user.id,
        segmentId: input.segmentId,
        parentId: input.parentId,
        tone: input.tone,
        agentType: "prospecting",
        generationType: "prospecting_list",
        title: `Prospección - ${segment.name}`,
        content: JSON.stringify(prospectingChannels),
        metadata: { segmentName: segment.name },
        status: "completed",
      });

      return { success: true, id: (generation as any)[0].insertId, channels: prospectingChannels, segmentName: segment.name };
    }),

  /**
   * Agente de Guiones de Video (Reels/TikTok)
   */
  videoScript: protectedProcedure
    .input(mutationInputSchema)
    .mutation(async ({ input, ctx }) => {
      const segment = await getSegmentById(input.segmentId);
      if (!segment) throw new Error("Segmento no encontrado");

      const prompt = agentPrompts.videoScript(
        segment.name,
        (segment.painPoints as string[]) || [],
        input.tone,
        input.refinementPrompt
      );

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a video script creator. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const scriptData = parseLLMJson(responseText);

      const generation = await createGeneration({
        userId: ctx.user.id,
        segmentId: input.segmentId,
        parentId: input.parentId,
        tone: input.tone,
        agentType: "video_script",
        generationType: "video_scripts",
        title: `Guiones Video - ${segment.name}`,
        content: JSON.stringify(scriptData.scripts),
        metadata: { segmentName: segment.name },
        status: "completed",
      });

      return { success: true, id: (generation as any)[0].insertId, scripts: scriptData.scripts, segmentName: segment.name };
    }),

  /**
   * Agente de Respuesta a Comentarios
   */
  commentReply: protectedProcedure
    .input(z.object({ commentText: z.string(), tone: z.string().optional().default("empathetic") }))
    .mutation(async ({ input, ctx }) => {
      const prompt = agentPrompts.commentReply(input.commentText, input.tone);

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an empathetic community manager. Respond only with valid JSON." },
          { role: "user", content: prompt },
        ],
      });

      const responseText = typeof response.choices[0].message.content === 'string' ? response.choices[0].message.content : "{}";
      const replyData = parseLLMJson(responseText);

      return { success: true, reply: replyData.reply };
    }),
});
