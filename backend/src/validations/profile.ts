import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    theme: z.enum(['light', 'dark'], { message: 'O tema debe ser light ou dark' }).optional(),
    customization: z.record(z.string(), z.unknown()).optional(),
    profileImageId: z
      .number()
      .int()
      .positive({ message: 'ID de imaxe inválido' })
      .optional()
      .nullable(),
    notificationPreferences: z
      .object({
        swap_created: z.boolean().optional(),
        swap_accepted: z.boolean().optional(),
        swap_rejected: z.boolean().optional(),
        swap_cancelled: z.boolean().optional(),
        swap_confirmation_pending: z.boolean().optional(),
        swap_completed: z.boolean().optional(),
        swap_expired: z.boolean().optional(),
      })
      .strict()
      .optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    userName: z
      .string()
      .min(3, 'O nome de usuario debe ter polo menos 3 caracteres')
      .max(30, 'O nome de usuario non pode ter máis de 30 caracteres')
      .regex(/^[a-zA-Z0-9_]+$/, 'O nome de usuario só pode conter letras, números e guións baixos')
      .optional(),
    email: z
      .string()
      .email('Email inválido')
      .max(100, 'O email non pode ter máis de 100 caracteres')
      .optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
    notificationPreferences: z
      .object({
        swap_created: z.boolean().optional(),
        swap_accepted: z.boolean().optional(),
        swap_rejected: z.boolean().optional(),
        swap_cancelled: z.boolean().optional(),
        swap_confirmation_pending: z.boolean().optional(),
        swap_completed: z.boolean().optional(),
        swap_expired: z.boolean().optional(),
      })
      .strict()
      .optional(),
  }),
});

export const savedListObjectIdSchema = z.object({
  params: z.object({
    objectId: z.string().regex(/^\d+$/, 'ID de obxecto inválido').transform(Number),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];
export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];
export type SavedListObjectIdParam = z.infer<typeof savedListObjectIdSchema>['params'];
