import { z } from 'zod';

// Helper to parse location from JSON string or object
const locationSchema = z.object({
  description: z
    .string()
    .min(1, 'A descrición da localización é obrigatoria')
    .max(500, 'A descrición da localización non pode ter máis de 500 caracteres'),
  latitude: z.number().min(-90, 'Latitud inválida').max(90, 'Latitud inválida'),
  longitude: z.number().min(-180, 'Lonxitude inválida').max(180, 'Lonxitude inválida'),
});

const locationInputSchema = z.union([
  locationSchema,
  z
    .string()
    .transform((val, ctx) => {
      try {
        return JSON.parse(val);
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Localización deve ser un obxecto JSON válido',
        });
        return z.NEVER;
      }
    })
    .pipe(locationSchema),
]);

export const createObjectSchema = z.object({
  body: z.object({
    type: z
      .enum(['street_find', 'giveaway', 'swap', 'business_excess'])
      .optional()
      .default('street_find'),
    title: z
      .string()
      .min(1, 'O título é obrigatorio')
      .max(100, 'O título non pode ter máis de 100 caracteres'),
    description: z
      .string()
      .min(1, 'A descrición é obrigatoria')
      .max(2000, 'A descrición non pode ter máis de 2000 caracteres'),
    location: locationInputSchema,
  }),
});

export const updateObjectSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(1, 'O título é obrigatorio')
      .max(100, 'O título non pode ter máis de 100 caracteres')
      .optional(),
    description: z
      .string()
      .min(1, 'A descrición é obrigatoria')
      .max(2000, 'A descrición non pode ter máis de 2000 caracteres')
      .optional(),
    location: locationInputSchema.optional(),
  }),
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID inválido').transform(Number),
  }),
});

export const objectIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID inválido').transform(Number),
  }),
});

export const feedQuerySchema = z.object({
  query: z.object({
    cursor: z.string().optional(),
    limit: z
      .string()
      .regex(/^\d+$/, 'Límite inválido')
      .transform(Number)
      .pipe(z.number().min(1).max(100))
      .optional()
      .default('20'),
  }),
});

export const searchObjectsSchema = z.object({
  query: z.object({
    q: z.string().max(200, 'A busca non pode ter máis de 200 caracteres').optional(),
    latitude: z
      .string()
      .regex(/^-?\d+(\.\d+)?$/, 'Latitud inválida')
      .transform(Number)
      .pipe(z.number().min(-90).max(90))
      .optional(),
    longitude: z
      .string()
      .regex(/^-?\d+(\.\d+)?$/, 'Lonxitude inválida')
      .transform(Number)
      .pipe(z.number().min(-180).max(180))
      .optional(),
    radius: z
      .string()
      .regex(/^\d+$/, 'Radio inválido')
      .transform(Number)
      .pipe(z.number().min(100).max(100000))
      .optional()
      .default('5000'),
    tags: z.string().max(500, 'Demasiadas etiquetas').optional(),
    cursor: z.string().optional(),
    limit: z
      .string()
      .regex(/^\d+$/, 'Límite inválido')
      .transform(Number)
      .pipe(z.number().min(1).max(100))
      .optional()
      .default('20'),
  }),
});

export type CreateObjectInput = z.infer<typeof createObjectSchema>['body'];
export type UpdateObjectInput = z.infer<typeof updateObjectSchema>['body'];
export type ObjectIdParam = z.infer<typeof objectIdParamSchema>['params'];
export type FeedQuery = z.infer<typeof feedQuerySchema>['query'];
export type SearchObjectsQuery = z.infer<typeof searchObjectsSchema>['query'];
