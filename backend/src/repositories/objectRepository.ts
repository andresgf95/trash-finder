import type { WhereOptions, IncludeOptions } from 'sequelize';
import { Op } from 'sequelize';
import type { FileMimeType } from '@models';
import { Object, User, File, Location, SavedList, SavedListObject } from '@models';
import type { ObjectType } from '@models/Object';
import type { PaginatedResult } from '@utils/pagination';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';
import { getSequelize } from '@config/database';

const sequelize = getSequelize();

type MutableWhere = WhereOptions & Record<string | symbol, any>;

function distanceInMeters(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(latitudeB - latitudeA);
  const longitudeDelta = toRadians(longitudeB - longitudeA);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(latitudeA)) *
      Math.cos(toRadians(latitudeB)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 6_371_000 * 2 * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

const objectInclude: IncludeOptions[] = [
  {
    association: 'author',
    attributes: ['id', 'userName'],
    include: [
      {
        association: 'profile',
        attributes: ['profileImageId'],
        include: [
          {
            association: 'profileImage',
            attributes: ['id', 'filename', 'path', 'mimeType', 'originalName'],
            required: false,
          },
        ],
        required: false,
      },
    ],
    required: true,
  },
  {
    association: 'location',
    required: false,
  },
  {
    association: 'company',
    attributes: ['id', 'name', 'slug', 'verified', 'logoUrl'],
    required: false,
  },
  {
    association: 'files',
    required: false,
    separate: true,
    limit: 5,
    order: [['created_at', 'ASC']],
  },
];

const objectIncludeForFeed: IncludeOptions[] = [
  {
    association: 'author',
    attributes: ['id', 'userName'],
    include: [
      {
        association: 'profile',
        attributes: ['profileImageId'],
        include: [
          {
            association: 'profileImage',
            attributes: ['id', 'filename', 'path', 'mimeType', 'originalName'],
            required: false,
          },
        ],
        required: false,
      },
    ],
    required: true,
  },
  {
    association: 'location',
    required: false,
  },
  {
    association: 'company',
    attributes: ['id', 'name', 'slug', 'verified', 'logoUrl'],
    required: false,
  },
  {
    association: 'files',
    required: false,
    separate: true,
    limit: 1,
    order: [['created_at', 'ASC']],
  },
];

export class ObjectRepository {
  async findFeed(options: {
    cursor?: string;
    limit: number;
    userId?: number;
  }): Promise<PaginatedResult<Object>> {
    const { cursor, limit, userId } = options;

    const paginationOptions = applyCursorPagination({ cursor, limit });
    const whereClause = buildCursorWhereClause(
      cursor,
      ['created_at', 'id'],
      [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ]
    );

    const where: MutableWhere = {
      [Op.and]: [
        ...(whereClause ? [whereClause] : []),
        { [Op.or]: [{ type: { [Op.ne]: 'business_excess' } }, { moderationStatus: 'approved' }] },
      ],
    };

    // Feed is global - don't filter by userId
    // userId is only used for isSaved field

    const objects = await Object.findAll({
      where,
      include: [...objectIncludeForFeed], // Create a copy to avoid mutating the shared constant
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: paginationOptions.limit,
      subQuery: false,
    });

    if (userId && objects.length > 0) {
      const objectIds = objects.map(o => o.id);
      const savedListId = await this.getSavedListId(userId);
      const savedItems = savedListId
        ? await SavedListObject.findAll({
            where: {
              objectId: { [Op.in]: objectIds },
              savedListId,
            },
            attributes: ['objectId'],
          })
        : [];
      const savedObjectIds = new Set(savedItems.map(s => s.objectId));
      objects.forEach(obj => {
        obj.isSaved = savedObjectIds.has(obj.id);
      });
    }

    const resultObjects = objects.slice(0, limit);

    return {
      data: resultObjects,
      nextCursor:
        objects.length > limit
          ? encodeCursor(
              {
                created_at: objects[limit - 1].createdAt,
                id: objects[limit - 1].id,
              },
              ['created_at', 'id']
            )
          : null,
      hasMore: objects.length > limit,
    };
  }

  async findById(id: number, userId?: number): Promise<Object | null> {
    const object = await Object.findOne({
      where: { id },
      include: objectInclude,
      subQuery: false,
    });

    if (!object) return null;
    if (
      object.type === 'business_excess' &&
      object.moderationStatus !== 'approved' &&
      object.userId !== userId
    ) {
      return null;
    }

    if (userId) {
      const savedListId = await this.getSavedListId(userId);
      const saved = savedListId
        ? await SavedListObject.findOne({ where: { objectId: id, savedListId } })
        : null;
      object.isSaved = !!saved;
    }

    return object;
  }

  async listBusinessExcessQueue(cursor?: string, limit = 20) {
    const cursorFields = ['created_at', 'id'];
    const order: Array<[string, 'DESC']> = [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ];
    const pagination = applyCursorPagination({ cursor, limit, order, cursorFields });
    const cursorWhere = buildCursorWhereClause(cursor, cursorFields, order);
    const where: MutableWhere = {
      type: 'business_excess',
      moderationStatus: 'pending',
    };
    if (cursorWhere) where[Op.and] = [cursorWhere];
    const objects = await Object.findAll({
      where,
      include: objectInclude,
      order,
      limit: pagination.limit,
      subQuery: false,
    });
    const data = objects.slice(0, limit);
    const lastObject = data[data.length - 1];
    const hasMore = objects.length > limit;
    return {
      data,
      hasMore,
      nextCursor:
        hasMore && lastObject
          ? encodeCursor({ created_at: lastObject.createdAt, id: lastObject.id }, cursorFields)
          : null,
    };
  }

  async create(data: {
    type: ObjectType;
    moderationStatus: 'pending' | 'approved' | 'rejected';
    title: string;
    description: string;
    userId: number;
    companyId: number | null;
    category: string | null;
    expiryDate: Date | null;
    location: {
      description: string;
      latitude: number | null;
      longitude: number | null;
    };
    files: Array<{
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      path: string;
    }>;
  }): Promise<Object> {
    return sequelize.transaction(async transaction => {
      const object = await Object.create(
        {
          title: data.title,
          description: data.description,
          userId: data.userId,
          type: data.type,
          moderationStatus: data.moderationStatus,
          companyId: data.companyId,
          category: data.category,
          expiryDate: data.expiryDate,
        },
        { transaction }
      );

      await Location.create(
        {
          objectId: object.id,
          description: data.location.description,
          latitude: data.location.latitude,
          longitude: data.location.longitude,
        },
        { transaction }
      );

      if (data.files.length > 0) {
        await File.bulkCreate(
          data.files.map(f => ({
            ...f,
            mimeType: f.mimeType as FileMimeType,
            objectId: object.id,
          })),
          { transaction }
        );
      }

      const createdObject = await Object.findByPk(object.id, {
        include: objectInclude,
        transaction,
      });

      return createdObject!;
    });
  }

  async update(
    id: number,
    userId: number,
    data: {
      title?: string;
      description?: string;
      location?: {
        description: string;
        latitude: number | null;
        longitude: number | null;
      };
    }
  ): Promise<Object | null> {
    return sequelize.transaction(async transaction => {
      const object = await Object.findOne({
        where: { id, userId },
        transaction,
      });

      if (!object) return null;

      if (data.title !== undefined) object.title = data.title;
      if (data.description !== undefined) object.description = data.description;
      if (object.type === 'business_excess') {
        object.moderationStatus = 'pending';
        object.moderatedByUserId = null;
        object.moderatedAt = null;
        object.moderationReviewNote = null;
      }

      await object.save({ transaction });

      if (data.location) {
        const location = await Location.findOne({
          where: { objectId: id },
          transaction,
        });

        if (location) {
          location.description = data.location.description;
          location.latitude = data.location.latitude;
          location.longitude = data.location.longitude;
          await location.save({ transaction });
        } else {
          await Location.create(
            {
              objectId: id,
              description: data.location.description,
              latitude: data.location.latitude,
              longitude: data.location.longitude,
            },
            { transaction }
          );
        }
      }

      const updatedObject = await Object.findByPk(id, {
        include: objectInclude,
        transaction,
      });

      return updatedObject;
    });
  }

  async delete(id: number, userId: number): Promise<boolean> {
    const object = await Object.findOne({
      where: { id, userId },
    });

    if (!object) return false;

    await object.destroy();
    return true;
  }

  async incrementKarma(userId: number, amount: number): Promise<void> {
    await User.increment('karma', { by: amount, where: { id: userId } });
  }

  private async getSavedListId(userId: number): Promise<number | null> {
    const savedList = await SavedList.findOne({
      where: { userId },
      attributes: ['id'],
    });
    return savedList?.id ?? null;
  }

  async isSaved(objectId: number, userId: number): Promise<boolean> {
    const savedListId = await this.getSavedListId(userId);
    if (!savedListId) return false;

    const saved = await SavedListObject.findOne({ where: { objectId, savedListId } });
    return !!saved;
  }

  async getUserObjectCount(userId: number): Promise<number> {
    return Object.count({ where: { userId } });
  }

  async searchFeed(options: {
    cursor?: string;
    limit: number;
    userId?: number;
    query?: string;
    latitude?: number;
    longitude?: number;
    radius?: number;
    tags?: string[];
    type?: ObjectType;
  }): Promise<PaginatedResult<Object>> {
    const { cursor, limit, userId, query, latitude, longitude, radius, tags, type } = options;

    const whereClause = buildCursorWhereClause(
      cursor,
      ['created_at', 'id'],
      [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ]
    );

    const where: MutableWhere = {};
    const filters: WhereOptions[] = [];

    if (type) filters.push({ type });

    if (query) {
      const pattern = `%${query}%`;
      if (sequelize.getDialect() === 'sqlite') {
        filters.push({
          [Op.or]: [{ title: { [Op.like]: pattern } }, { description: { [Op.like]: pattern } }],
        });
      } else {
        filters.push({
          [Op.or]: [{ title: { [Op.iLike]: pattern } }, { description: { [Op.iLike]: pattern } }],
        });
      }
    }

    if (tags && tags.length > 0) {
      if (sequelize.getDialect() === 'sqlite') {
        const tagConditions = tags.map(tag => ({ title: { [Op.like]: `%${tag}%` } }));
        filters.push({ [Op.or]: tagConditions });
      } else {
        const tagConditions = tags.map(tag => ({ title: { [Op.iLike]: `%${tag}%` } }));
        filters.push({ [Op.or]: tagConditions });
      }
    }
    filters.push({
      [Op.or]: [{ type: { [Op.ne]: 'business_excess' } }, { moderationStatus: 'approved' }],
    });
    where[Op.and] = filters;

    // Create a local copy of the include array to avoid mutating the shared constant
    const localInclude = [...objectIncludeForFeed];

    if (latitude !== undefined && longitude !== undefined && radius !== undefined) {
      const latitudeDelta = radius / 110_000;
      const minLatitude = Math.max(-90, latitude - latitudeDelta);
      const maxLatitude = Math.min(90, latitude + latitudeDelta);
      const maxAbsoluteLatitude = Math.max(Math.abs(minLatitude), Math.abs(maxLatitude));
      const longitudeDelta =
        radius / (110_000 * Math.max(Math.cos((maxAbsoluteLatitude * Math.PI) / 180), 0.000001));
      const locationWhere: MutableWhere = {
        latitude: {
          [Op.between]: [minLatitude, maxLatitude],
        },
        deletedAt: null,
      };

      if (longitudeDelta < 180) {
        const minimumLongitude = longitude - longitudeDelta;
        const maximumLongitude = longitude + longitudeDelta;
        if (minimumLongitude < -180) {
          locationWhere[Op.or] = [
            { longitude: { [Op.gte]: minimumLongitude + 360 } },
            { longitude: { [Op.lte]: maximumLongitude } },
          ];
        } else if (maximumLongitude > 180) {
          locationWhere[Op.or] = [
            { longitude: { [Op.gte]: minimumLongitude } },
            { longitude: { [Op.lte]: maximumLongitude - 360 } },
          ];
        } else {
          locationWhere.longitude = { [Op.between]: [minimumLongitude, maximumLongitude] };
        }
      }

      localInclude.push({ association: 'location', required: true, where: locationWhere });
    }

    const order: Array<[string, 'DESC']> = [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ];
    let objects: Object[];
    if (latitude !== undefined && longitude !== undefined && radius !== undefined) {
      const candidateLimit = Math.max(limit * 2, 50);
      const matchingObjects: Object[] = [];
      let scanCursor = cursor;
      let exhausted = false;

      while (matchingObjects.length <= limit && !exhausted) {
        const scanCursorWhere = buildCursorWhereClause(scanCursor, ['created_at', 'id'], order);
        const scanWhere: MutableWhere =
          scanCursorWhere === null ? { ...where } : { [Op.and]: [where, scanCursorWhere] };
        const candidates = await Object.findAll({
          where: scanWhere,
          include: localInclude,
          order,
          limit: candidateLimit,
          subQuery: false,
        });
        if (candidates.length === 0) break;

        matchingObjects.push(
          ...candidates.filter(candidate => {
            if (candidate.location?.latitude == null || candidate.location.longitude == null) {
              return false;
            }
            const candidateLatitude = Number(candidate.location?.latitude);
            const candidateLongitude = Number(candidate.location?.longitude);
            return (
              Number.isFinite(candidateLatitude) &&
              Number.isFinite(candidateLongitude) &&
              distanceInMeters(latitude, longitude, candidateLatitude, candidateLongitude) <= radius
            );
          })
        );

        const lastCandidate = candidates[candidates.length - 1];
        scanCursor = encodeCursor({ created_at: lastCandidate.createdAt, id: lastCandidate.id }, [
          'created_at',
          'id',
        ]);
        exhausted = candidates.length < candidateLimit;
      }
      objects = matchingObjects.slice(0, limit + 1);
    } else {
      const pageWhere: MutableWhere =
        whereClause === null ? { ...where } : { [Op.and]: [where, whereClause] };
      objects = await Object.findAll({
        where: pageWhere,
        include: localInclude,
        order,
        limit: limit + 1,
        subQuery: false,
      });
    }

    if (userId && objects.length > 0) {
      const objectIds = objects.map(o => o.id);
      const savedListId = await this.getSavedListId(userId);
      const savedItems = savedListId
        ? await SavedListObject.findAll({
            where: {
              objectId: { [Op.in]: objectIds },
              savedListId,
            },
            attributes: ['objectId'],
          })
        : [];
      const savedObjectIds = new Set(savedItems.map(s => s.objectId));
      objects.forEach(obj => {
        obj.isSaved = savedObjectIds.has(obj.id);
      });
    }

    const resultObjects = objects.slice(0, limit);

    return {
      data: resultObjects,
      nextCursor:
        objects.length > limit
          ? encodeCursor(
              {
                created_at: objects[limit - 1].createdAt,
                id: objects[limit - 1].id,
              },
              ['created_at', 'id']
            )
          : null,
      hasMore: objects.length > limit,
    };
  }
}

export const objectRepository = new ObjectRepository();
