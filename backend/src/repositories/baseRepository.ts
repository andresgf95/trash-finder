import type {
  Model,
  ModelStatic,
  FindOptions,
  WhereOptions,
  CreateOptions,
  UpdateOptions,
  DestroyOptions,
  Transaction,
  Includeable,
} from 'sequelize';
import { Op } from 'sequelize';
import type { PaginatedResult } from '@utils/pagination';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';

export interface BaseRepository<T extends Model> {
  findById(id: number, options?: FindOptions): Promise<T | null>;
  findAll(options?: FindOptions): Promise<T[]>;
  findOne(options: FindOptions): Promise<T | null>;
  findAndCountAll(options?: FindOptions): Promise<{ count: number; rows: T[] }>;
  create(data: Partial<T>, options?: CreateOptions): Promise<T>;
  update(id: number, data: Partial<T>, options?: UpdateOptions): Promise<T | null>;
  delete(id: number, options?: DestroyOptions): Promise<boolean>;
  count(where?: WhereOptions): Promise<number>;
}

export abstract class BaseRepositoryImpl<T extends Model> implements BaseRepository<T> {
  protected model: ModelStatic<T>;

  constructor(model: ModelStatic<T>) {
    this.model = model;
  }

  async findById(id: number, options?: FindOptions): Promise<T | null> {
    return this.model.findByPk(id, options);
  }

  async findAll(options?: FindOptions): Promise<T[]> {
    return this.model.findAll(options);
  }

  async findOne(options: FindOptions): Promise<T | null> {
    return this.model.findOne(options);
  }

  async findAndCountAll(options?: FindOptions): Promise<{ count: number; rows: T[] }> {
    return this.model.findAndCountAll(options);
  }

  async create(data: Partial<T>, options?: CreateOptions): Promise<T> {
    return this.model.create(data as any, options);
  }

  async update(id: number, data: Partial<T>, options?: UpdateOptions): Promise<T | null> {
    const instance = await this.model.findByPk(id, { transaction: options?.transaction });
    if (!instance) return null;

    Object.assign(instance, data);
    await instance.save({ transaction: options?.transaction });
    return instance;
  }

  async delete(id: number, options?: DestroyOptions): Promise<boolean> {
    const destroyed = await this.model.destroy({ where: { id } as any, ...options });
    return destroyed > 0;
  }

  async count(where?: WhereOptions): Promise<number> {
    return this.model.count({ where });
  }

  protected async findWithCursorPagination(options: {
    cursor?: string;
    limit: number;
    order: [string, string][];
    cursorFields: string[];
    where?: WhereOptions;
    include?: Includeable | Includeable[];
    userId?: number;
    savedListAssociation?: { throughModel: ModelStatic<Model>; userIdField: string };
  }): Promise<PaginatedResult<T>> {
    const {
      cursor,
      limit,
      order,
      cursorFields,
      where = {},
      include,
      userId,
      savedListAssociation,
    } = options;

    const paginationOptions = applyCursorPagination({ cursor, limit });
    const whereClause = buildCursorWhereClause(cursor, cursorFields, order);

    const finalWhere: WhereOptions & Record<string, any> = {
      ...whereClause,
      ...where,
    };

    const records = await this.model.findAll({
      where: finalWhere,
      include,
      order,
      limit: paginationOptions.limit,
      subQuery: false,
    });

    if (userId && savedListAssociation && records.length > 0) {
      const recordIds = records.map(r => r.get('id') as number);
      const savedItems = await savedListAssociation.throughModel.findAll({
        where: {
          [savedListAssociation.userIdField]: { [Op.in]: recordIds },
          savedListId: `(
            SELECT id FROM saved_lists 
            WHERE user_id = ${userId} AND deleted_at IS NULL
          )`,
        },
        attributes: [savedListAssociation.userIdField],
      });
      const savedIds = new Set(
        savedItems.map(s => s.get(savedListAssociation.userIdField) as number)
      );
      records.forEach(record => {
        (record as T & { isSaved?: boolean }).isSaved = savedIds.has(record.get('id') as number);
      });
    }

    const lastRecord = records[limit - 1];
    const cursorValues: Record<string, unknown> = {};
    if (lastRecord) {
      cursorFields.forEach(field => {
        cursorValues[field] = lastRecord.get(field);
      });
    }

    return {
      data: records,
      nextCursor:
        records.length > limit && Object.keys(cursorValues).length > 0
          ? encodeCursor(cursorValues, cursorFields)
          : null,
      hasMore: records.length > limit,
    };
  }

  protected async incrementField(
    id: number,
    field: string,
    amount: number,
    transaction?: Transaction
  ): Promise<void> {
    await this.model.increment(field, { by: amount, where: { id } as any, transaction });
  }
}
