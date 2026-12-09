import { z } from "zod";

export const workflowVersionSelectionSchema = z.strictObject({
  workflowId: z.string().uuid(),
  page: z.number().int().min(1).max(99999),
});
export type WorkflowVersionSelection = z.infer<
  typeof workflowVersionSelectionSchema
>;

export const draftParts = [
  "graph",
  "features",
  "environment variables",
  "conversation variables",
] as const;

// Public metadata only. Graphs, variable values and account details stay server-side.
export const workflowVersionsSchema = z.object({
  versions: z
    .array(
      z.object({
        id: z.string().uuid(),
        name: z.string().max(200),
        version: z.string().max(100),
        number: z.number().int().positive().nullable(),
        createdAt: z.number().int().nonnegative(),
      }),
    )
    .max(10),
  page: z.number().int().min(1).max(99999),
  hasMore: z.boolean(),
  // Which parts of the saved draft differ from Dify's current publication.
  // Labels only, never values. Null when this page carries no draft row.
  draft: z
    .object({
      published: z.boolean(),
      changed: z.array(z.enum(draftParts)).max(draftParts.length),
      // Set when Dify's publication could not be read, so nothing was compared.
      failed: z.literal(true).optional(),
    })
    .nullable()
    .optional(),
});
export type WorkflowVersions = z.infer<typeof workflowVersionsSchema>;
