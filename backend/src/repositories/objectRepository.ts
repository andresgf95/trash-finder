import type { WhereOptions, IncludeOptions } from 'sequelize';
import { Op, Order, literal, fn, col } from 'sequelize';
import type { FileMimeType } from '@models';
import { Object, User, File, Location, SavedList, SavedListObject } from '@models';
import type { ObjectType } from '@models/Object';
import type { PaginatedResult } from '@utils/pagination';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';
import { getSequelize } from '@config/database';

const sequelize = getSequelize();

const EARTH_RADIUS_KM = 6371;

type MutableWhere = WhereOptions & Record<string | symbol, any>;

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
      ...whereClause,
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
      const savedItems = await SavedListObject.findAll({
        where: {
          objectId: { [Op.in]: objectIds },
          savedListId: literal(
            `(SELECT id FROM saved_lists WHERE user_id = ${userId} AND deleted_at IS NULL)`
          ),
        },
        attributes: ['objectId'],
      });
      const savedObjectIds = new Set(savedItems.map(s => s.objectId));
      objects.forEach(obj => {
        (obj as any).isSaved = savedObjectIds.has(obj.id);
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

    if (userId) {
      const saved = await SavedListObject.findOne({
        where: {
          objectId: id,
          savedListId: literal(
            `(SELECT id FROM saved_lists WHERE user_id = ${userId} AND deleted_at IS NULL)`
          ),
        },
      });
      (object as any).isSaved = !!saved;
    }

    return object;
  }

  async create(data: {
    type: ObjectType;
    title: string;
    description: string;
    userId: number;
    location: {
      description: string;
      latitude: number;
      longitude: number;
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
        latitude: number;
        longitude: number;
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

  async isSaved(objectId: number, userId: number): Promise<boolean> {
    const saved = await SavedListObject.findOne({
      where: {
        objectId,
        savedListId: literal(
          `(SELECT id FROM saved_lists WHERE user_id = ${userId} AND deleted_at IS NULL)`
        ),
      },
    });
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
  }): Promise<PaginatedResult<Object>> {
    const { cursor, limit, userId, query, latitude, longitude, radius, tags } = options;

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
      ...whereClause,
    };

    if (query) {
      const pattern = `%${query}%`;
      if (sequelize.getDialect() === 'sqlite') {
        where[Op.or] = [{ title: { [Op.like]: pattern } }, { description: { [Op.like]: pattern } }];
      } else {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
        ];
      }
    }

    if (tags && tags.length > 0) {
      where[Op.and] = where[Op.and] || [];
      if (sequelize.getDialect() === 'sqlite') {
        const tagConditions = tags.map(tag => ({ title: { [Op.like]: `%${tag}%` } }));
        where[Op.and].push({ [Op.or]: tagConditions });
      } else {
        const tagConditions = tags.map(tag => ({ title: { [Op.iLike]: `%${tag}%` } }));
        where[Op.and].push({ [Op.or]: tagConditions });
      }
    }

    let hasLocationFilter = false;
    // Create a local copy of the include array to avoid mutating the shared constant
    const localInclude = [...objectIncludeForFeed];

    if (latitude !== undefined && longitude !== undefined && radius !== undefined) {
      hasLocationFilter = true;
      const lat = latitude;
      const lon = longitude;
      const radKm = radius / 1000;
      const isSqlite = sequelize.getDialect() === 'sqlite';

      if (isSqlite) {
        // For SQLite, use a simple bounding box approximation
        // 1 degree latitude ≈ 111 km, 1 degree longitude ≈ 111 km * cos(lat)
        const latDelta = radKm / 111;
        const lonDelta = radKm / (111 * Math.cos((lat * Math.PI) / 180));

        // Use include with where condition instead of EXISTS subquery
        localInclude.push({
          association: 'location',
          required: true,
          where: {
            latitude: {
              [Op.between]: [lat - latDelta, lat + latDelta],
            },
            longitude: {
              [Op.between]: [lon - lonDelta, lon + lonDelta],
            },
            deletedAt: null,
          },
        });
      } else {
        // PostgreSQL - use proper Haversine formula (bounding box approximation for now)
        const rad = radius / 1000;
        const lat = latitude;
        const lon = longitude;

        const latDelta = radKm / 111;
        const lonDelta = radKm / (111 * Math.cos((lat * Math.PI) / 180));

        localInclude.push({
          association: 'location',
          required: true,
          where: {
            latitude: {
              [Op.between]: [lat - latDelta, lat + latDelta],
            },
            longitude: {
              [Op.between]: [lon - lonDelta, lon + lonDelta],
            },
            deletedAt: null,
          },
        });
      }
    }

    const objects = await Object.findAll({
      where,
      include: localInclude, // Use local copy instead of shared constant
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: paginationOptions.limit,
      subQuery: false,
    });

    if (userId && objects.length > 0) {
      const objectIds = objects.map(o => o.id);
      const savedItems = await SavedListObject.findAll({
        where: {
          objectId: { [Op.in]: objectIds },
          savedListId: literal(
            `(SELECT id FROM saved_lists WHERE user_id = ${userId} AND deleted_at IS NULL)`
          ),
        },
        attributes: ['objectId'],
      });
      const savedObjectIds = new Set(savedItems.map(s => s.objectId));
      objects.forEach(obj => {
        (obj as any).isSaved = savedObjectIds.has(obj.id);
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
