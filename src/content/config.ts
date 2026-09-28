import { defineCollection, z } from 'astro:content';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    schema: docsSchema({
      extend: z.object({
        // Pages that teach offensive technique set this. PageTitle then renders
        // the standard authorized-use notice under the H1, the same words in the
        // same place on every such page, instead of a hand-copied danger box.
        authorizedUse: z.boolean().optional(),
      }),
    }),
  }),
};
