import { z } from 'zod';

const idParam = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
});

export const createSwapSchema = z.object({
  body: z.object({
    offeredObjectId: z.number().int().positive(),
    wantedObjectId: z.number().int().positive().optional(),
    wantedDescription: z.string().max(1000).optional(),
    wantedTags: z.array(z.string().max(50)).max(20).optional(),
  }),
});

export const swapIdSchema = idParam;

export const createCompanySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(150),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    logoUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    description: z.string().max(2000).optional(),
    address: z.string().max(500).optional(),
  }),
});

export const updateCompanySchema = z.object({
  ...createCompanySchema.shape,
  body: createCompanySchema.shape.body.partial(),
  ...idParam.shape,
});

export const companySlugSchema = z.object({
  params: z.object({ slug: z.string().min(1).max(100) }),
});

export const companyIdSchema = idParam;

export const impactCompanySchema = idParam;

export const impactLeaderboardSchema = z.object({
  query: z.object({
    type: z.enum(['users', 'companies']).default('users'),
    period: z.enum(['week', 'month', 'year']).default('month'),
    limit: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .pipe(z.number().min(1).max(100))
      .default('10'),
  }),
});
