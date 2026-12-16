import * as z from "zod/v4";

export const emptyInputSchema = z.strictObject({});

export const pathInputSchema = z.strictObject({
  path: z.string().min(1).max(260)
});

export const listOutputSchema = z.strictObject({
  files: z.array(z.string())
});

export const sourceOutputSchema = z.strictObject({
  path: z.string(),
  source: z.string()
});

export const auditOutputSchema = z.strictObject({
  path: z.string(),
  issues: z.array(z.strictObject({
    rule: z.string(),
    message: z.string()
  }))
});

export const patchOutputSchema = z.strictObject({
  path: z.string(),
  before: z.string(),
  after: z.string()
});
