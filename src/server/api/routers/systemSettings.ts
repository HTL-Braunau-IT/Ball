import { backendProcedure, createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { z } from "zod";

export const systemSettingsRouter = createTRPCRouter({
  // Get sales enabled status (public for homepage access)
  getSalesEnabled: publicProcedure.query(async ({ ctx }) => {
    const setting = await ctx.db.systemSettings.findUnique({
      where: { id: 1 },
    });
    // Default to true if row doesn't exist (backward compatible)
    return setting?.salesEnabled ?? true;
  }),

  // Toggle sales enabled (admin only)
  setSalesEnabled: backendProcedure
    .input(z.object({ enabled: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.systemSettings.upsert({
        where: { id: 1 },
        update: {
          salesEnabled: input.enabled,
          updatedBy: ctx.session.user.name ?? "Unknown",
        },
        create: {
          id: 1,
          salesEnabled: input.enabled,
          updatedBy: ctx.session.user.name ?? "Unknown",
        },
      });

      return { success: true, enabled: input.enabled };
    }),
});

