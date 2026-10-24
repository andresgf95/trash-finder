import { z } from 'zod';

export const fileIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID inválido').transform(Number),
  }),
});

export type FileIdParam = z.infer<typeof fileIdParamSchema>['params'];
