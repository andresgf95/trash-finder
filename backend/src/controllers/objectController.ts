import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { objectService } from '@services/objectService';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { paginationQueryParamsSchema } from '@validations/pagination';

export const objectController = {
  getFeed: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { cursor, limit } = req.query as { cursor?: string; limit?: string };
    const userId = req.user?.userId;

    const result = await objectService.getFeed(cursor, Number(limit) || 20, userId);

    successResponse.ok(
      res,
      {
        objects: result.objects,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      'OBJECTS_LISTED',
      {
        pagination: {
          nextCursor: result.nextCursor ?? undefined,
          hasMore: result.hasMore,
        },
      }
    );
  }),

  searchFeed: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { cursor, limit, q, latitude, longitude, radius, tags, type } = req.query as {
      cursor?: string;
      limit?: string;
      q?: string;
      latitude?: number | string;
      longitude?: number | string;
      radius?: number | string;
      tags?: string;
      type?: 'street_find' | 'giveaway' | 'swap' | 'business_excess';
    };
    const userId = req.user?.userId;

    const tagArray = tags
      ? tags
          .split(',')
          .map(t => t.trim())
          .filter(Boolean)
      : undefined;

    const result = await objectService.searchFeed({
      cursor,
      limit: Number(limit) || 20,
      userId,
      query: q,
      latitude: latitude === undefined ? undefined : Number(latitude),
      longitude: longitude === undefined ? undefined : Number(longitude),
      radius: radius === undefined ? undefined : Number(radius),
      tags: tagArray,
      type,
    });

    successResponse.ok(
      res,
      {
        objects: result.objects,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      'OBJECTS_LISTED',
      {
        pagination: {
          nextCursor: result.nextCursor ?? undefined,
          hasMore: result.hasMore,
        },
      }
    );
  }),
  moderationQueue: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { cursor, limit } = paginationQueryParamsSchema.parse(req.query);
    const result = await objectService.listBusinessExcessModerationQueue(cursor, limit);
    successResponse.ok(
      res,
      {
        objects: result.data,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      undefined,
      { pagination: { nextCursor: result.nextCursor ?? undefined, hasMore: result.hasMore } }
    );
  }),
  reviewBusinessExcess: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { decision, reason } = req.body as { decision: 'approved' | 'rejected'; reason?: string };
    const object = await objectService.reviewBusinessExcess(
      req.user!.userId,
      Number(req.params.id),
      decision,
      reason
    );
    successResponse.ok(res, { object });
  }),

  getById: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const userId = req.user?.userId;

    const object = await objectService.getById(Number(id), userId);

    successResponse.ok(res, { object }, 'OBJECT_FOUND');
  }),

  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { type, title, description, location, companyId, category, expiryDate } = req.body;
    const files = req.files as Express.Multer.File[];
    const userId = req.user!.userId;

    if (!files || files.length === 0) {
      errorResponse.badRequest(res, 'VALIDATION_FAILED', 'Debes subir polo menos unha imaxe');
      return;
    }

    const object = await objectService.create({
      type,
      title,
      description,
      userId,
      companyId,
      category,
      expiryDate,
      location: typeof location === 'string' ? JSON.parse(location) : location,
      files,
    });

    successResponse.created(res, { object }, 'OBJECT_CREATED');
  }),

  update: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const { title, description, location } = req.body;
    const userId = req.user!.userId;

    const object = await objectService.update(Number(id), userId, {
      title,
      description,
      location: location
        ? typeof location === 'string'
          ? JSON.parse(location)
          : location
        : undefined,
    });

    successResponse.ok(res, { object }, 'OBJECT_UPDATED');
  }),

  delete: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const userId = req.user!.userId;

    await objectService.delete(Number(id), userId);

    successResponse.noContent(res, 'OBJECT_DELETED');
  }),
};
