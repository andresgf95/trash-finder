import type { IncludeOptions } from 'sequelize';
import { Op, WhereOptions, literal } from 'sequelize';
import type { Object } from '@models';
import { SavedList, SavedListObject, User, File, Location, UserProfile } from '@models';
import { BaseRepositoryImpl } from './baseRepository';
import type { PaginatedResult } from '@utils/pagination';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';
import { getSequelize } from '@config/database';
import { ConflictError } from '@middlewares/errorHandler';

const sequelize = getSequelize();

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

export class SavedListRepository extends BaseRepositoryImpl<SavedList> {
  constructor() {
    super(SavedList);
  }

  async getOrCreateForUser(userId: number): Promise<SavedList> {
    let savedList = await this.model.findOne({ where: { userId } });
    if (!savedList) {
      savedList = await this.model.create({ userId });
    }
    return savedList;
  }

  async getSavedListId(userId: number): Promise<number | null> {
    const savedList = await this.model.findOne({
      where: { userId },
      attributes: ['id'],
    });
    return savedList?.id ?? null;
  }

  async addObject(userId: number, objectId: number): Promise<SavedListObject> {
    const savedList = await this.getOrCreateForUser(userId);

    // Check if already saved
    const existing = await SavedListObject.findOne({
      where: { savedListId: savedList.id, objectId },
    });
    if (existing) {
      throw new ConflictError('Este obxeto xa está na túa lista de gardados');
    }

    return SavedListObject.create({
      savedListId: savedList.id,
      objectId,
    });
  }

  async removeObject(userId: number, objectId: number): Promise<boolean> {
    const savedList = await this.model.findOne({ where: { userId } });
    if (!savedList) return false;

    const result = await SavedListObject.destroy({
      where: {
        savedListId: savedList.id,
        objectId,
      },
    });
    return result > 0;
  }

  async getObjects(
    userId: number,
    options: {
      cursor?: string;
      limit: number;
    }
  ): Promise<PaginatedResult<Object>> {
    const { cursor, limit } = options;
    const savedList = await this.getOrCreateForUser(userId);

    const paginationOptions = applyCursorPagination({ cursor, limit });
    const whereClause = buildCursorWhereClause(
      cursor,
      ['created_at', 'id'],
      [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ]
    );

    const savedItems = await SavedListObject.findAll({
      where: {
        savedListId: savedList.id,
        ...whereClause,
      },
      include: [
        {
          association: 'object',
          include: objectInclude,
          required: true,
        },
      ],
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: paginationOptions.limit,
      subQuery: false,
    });

    const objects = savedItems.map(item => item.object!).filter(Boolean);

    return {
      data: objects,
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

  async isSaved(userId: number, objectId: number): Promise<boolean> {
    const savedList = await this.model.findOne({
      where: { userId },
      attributes: ['id'],
    });
    if (!savedList) return false;

    const saved = await SavedListObject.findOne({
      where: {
        savedListId: savedList.id,
        objectId,
      },
    });
    return !!saved;
  }

  async getSavedCount(userId: number): Promise<number> {
    const savedList = await this.model.findOne({
      where: { userId },
      attributes: ['id'],
    });
    if (!savedList) return 0;

    return SavedListObject.count({ where: { savedListId: savedList.id } });
  }

  async getSavedObjectIds(userId: number): Promise<number[]> {
    const savedList = await this.model.findOne({
      where: { userId },
      attributes: ['id'],
    });
    if (!savedList) return [];

    const savedItems = await SavedListObject.findAll({
      where: { savedListId: savedList.id },
      attributes: ['objectId'],
    });
    return savedItems.map(s => s.objectId);
  }
}

export const savedListRepository = new SavedListRepository();
