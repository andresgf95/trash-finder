import { z } from 'zod';

export const paginationQueryParamsSchema = z.object({
  cursor: z.string().max(512).optional(),
  limit: z
    .union([z.string().regex(/^\d+$/, 'Límite inválido').transform(Number), z.number()])
    .pipe(z.number().min(1).max(100))
    .optional()
    .default(20),
});

export const paginationQuerySchema = z.object({ query: paginationQueryParamsSchema });

export type PaginationQuery = z.infer<typeof paginationQueryParamsSchema>;
