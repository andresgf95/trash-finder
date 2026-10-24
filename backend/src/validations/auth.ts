import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    userName: z
      .string()
      .min(3, 'O nome de usuario debe ter polo menos 3 caracteres')
      .max(30, 'O nome de usuario non pode ter máis de 30 caracteres')
      .regex(/^[a-zA-Z0-9_]+$/, 'O nome de usuario só pode conter letras, números e guións baixos'),
    email: z
      .string()
      .email('Email inválido')
      .max(100, 'O email non pode ter máis de 100 caracteres'),
    password: z
      .string()
      .min(8, 'A contrasinal debe ter polo menos 8 caracteres')
      .max(128, 'A contrasinal non pode ter máis de 128 caracteres')
      .regex(/[A-Z]/, 'A contrasinal debe conter polo menos unha maiúscula')
      .regex(/[a-z]/, 'A contrasinal debe conter polo menos unha minúscula')
      .regex(/[0-9]/, 'A contrasinal debe conter polo menos un número')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'A contrasinal debe conter polo menos un símbolo especial'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'A contrasinal é obrigatoria'),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token é obrigatorio'),
  }),
});

export const logoutSchema = z.object({
  body: z
    .object({
      refreshToken: z.string().min(1, 'Refresh token é obrigatorio').optional(),
    })
    .passthrough(),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type RefreshInput = z.infer<typeof refreshSchema>['body'];
export type LogoutInput = z.infer<typeof logoutSchema>['body'];
