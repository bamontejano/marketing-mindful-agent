import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { agentsRouter } from "./routers/agents";
import { getAllSegments, getGenerationsByUser, deleteGeneration, getSegmentById, getGenerationById } from "./db-helpers";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  agents: agentsRouter,
  segments: router({
    list: publicProcedure.query(async () => {
      return getAllSegments();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getSegmentById(input.id);
      }),
  }),
  generations: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getGenerationsByUser(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getGenerationById(input.id);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return deleteGeneration(input.id);
      }),
    export: protectedProcedure
      .input(z.object({ id: z.number(), format: z.enum(["text", "json"]) }))
      .mutation(async ({ input, ctx }) => {
        const generation = await getGenerationById(input.id);
        if (!generation) throw new Error("Generation not found");
        
        let content = "";
        const data = typeof generation.content === "string" ? JSON.parse(generation.content) : generation.content;
        
        if (input.format === "json") {
          content = JSON.stringify(data, null, 2);
        } else {
          content = `${generation.agentType.toUpperCase()} - Segmento ${generation.segmentId}\n\n${JSON.stringify(data, null, 2)}`;
        }
        
        return {
          success: true,
          content,
          filename: `${generation.agentType}-${new Date().getTime()}.${input.format === "json" ? "json" : "txt"}`
        };
      }),
  }),
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
