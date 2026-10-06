import { z } from 'zod';

export const reportObjectSchema = z.object({
  body: z.object({
    reason: z.string()
      .min(1, 'O motivo é obrigatorio')
      .max(500, 'O motivo non pode ter máis de 500 caracteres'),
    details: z.string()
      .max(1000, 'Os detalles non poden ter máis de 1000 caracteres')
      .optional()
  }),
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID de obxecto inválido').transform(Number)
  })
});

export const reportObjectParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID de obxecto inválido').transform(Number)
  })
});

export type ReportObjectInput = z.infer<typeof reportObjectSchema>['body'];
export type ReportObjectParam = z.infer<typeof reportObjectSchema>['params'];