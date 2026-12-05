import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Pages that teach offensive technique set this. PageTitle then renders
        // the standard authorized-use notice under the H1, the same words in the
        // same place on every such page, instead of a hand-copied danger box.
        authorizedUse: z.boolean().optional(),
        // The date someone last re-checked this page's facts against their
        // sources (not merely edited it). Required: scripts/check-freshness.mjs
        // fails the build without it, and the weekly freshness workflow lists
        // pages whose review is older than 90 days.
        lastReviewed: z.coerce.date().optional(),
      }),
    }),
  }),
};
