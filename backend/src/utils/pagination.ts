import { Op, WhereOptions, OrderItem } from 'sequelize';
import { PAGINATION } from './constants';

export interface CursorPaginationOptions {
  limit?: number;
  cursor?: string;
  order?: OrderItem[];
  cursorFields?: readonly string[];
}

export interface PaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

export function parseCursor(cursor: string | undefined, fields: readonly string[] = PAGINATION.DEFAULT_CURSOR_FIELDS): Record<string, unknown> | null {
  if (!cursor) return null;

  try {
    const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
    const values = decoded.split('|');

    if (values.length !== fields.length) {
      return null;
    }

    const result: Record<string, unknown> = {};
    fields.forEach((field, index) => {
      let value: unknown = values[index];

      if (field === 'id' || field.endsWith('_id')) {
        value = parseInt(values[index] as string, 10);
      } else if (field.includes('at') || field === 'created_at' || field === 'updated_at') {
        value = new Date(values[index] as string);
      }

      result[field] = value;
    });

    return result;
  } catch {
    return null;
  }
}

export function encodeCursor(values: Record<string, unknown>, fields: readonly string[] = PAGINATION.DEFAULT_CURSOR_FIELDS): string {
  const orderedValues = fields.map(field => {
    const value = values[field];
    if (value instanceof Date) {
      return value.toISOString();
    }
    return String(value);
  });

  return Buffer.from(orderedValues.join('|'), 'utf-8').toString('base64');
}

function orderDirection(order: OrderItem[], index: number): string {
  const item = order[index];
  if (Array.isArray(item) && item.length > 1 && typeof item[1] === 'string') {
    return item[1];
  }
  return 'DESC';
}

export function buildCursorWhereClause(
  cursor: string | undefined,
  fields: readonly string[] = PAGINATION.DEFAULT_CURSOR_FIELDS,
  order: OrderItem[] = [['created_at', 'DESC'], ['id', 'DESC']]
): WhereOptions | null {
  const parsedCursor = parseCursor(cursor, fields);

  if (!parsedCursor) return null;

  const conditions: WhereOptions[] = [];

  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    const cursorValue = parsedCursor[field];
    const direction = orderDirection(order, i);

    if (i === 0) {
      if (direction === 'DESC') {
        conditions.push({ [field]: { [Op.lt]: cursorValue } });
      } else {
        conditions.push({ [field]: { [Op.gt]: cursorValue } });
      }
    } else {
      const prevFields = fields.slice(0, i);
      const prevConditions = prevFields.map((prevField, idx) => {
        const prevDirection = orderDirection(order, idx);
        const prevValue = parsedCursor[prevField];

        if (prevDirection === 'DESC') {
          return { [prevField]: { [Op.lte]: prevValue } };
        }
        return { [prevField]: { [Op.gte]: prevValue } };
      });

      if (direction === 'DESC') {
        conditions.push({
          [Op.and]: [
            ...prevConditions,
            { [field]: { [Op.lt]: cursorValue } }
          ]
        });
      } else {
        conditions.push({
          [Op.and]: [
            ...prevConditions,
            { [field]: { [Op.gt]: cursorValue } }
          ]
        });
      }
    }
  }

  return { [Op.or]: conditions };
}

export function applyCursorPagination<T>(
  options: CursorPaginationOptions = {}
): {
  limit: number;
  where: WhereOptions | null;
  order: OrderItem[];
} {
  const {
    limit = PAGINATION.DEFAULT_LIMIT,
    cursor,
    order = [['created_at', 'DESC'], ['id', 'DESC']],
    cursorFields = PAGINATION.DEFAULT_CURSOR_FIELDS
  } = options;

  const clampedLimit = Math.min(Math.max(1, limit), PAGINATION.MAX_LIMIT);
  const where = buildCursorWhereClause(cursor, cursorFields, order);

  return {
    limit: clampedLimit + 1,
    where,
    order
  };
}

export function getPaginatedResult<T>(
  data: T[],
  options: CursorPaginationOptions = {}
): PaginatedResult<T> {
  const { limit = PAGINATION.DEFAULT_LIMIT, cursorFields = PAGINATION.DEFAULT_CURSOR_FIELDS } = options;
  const clampedLimit = Math.min(Math.max(1, limit), PAGINATION.MAX_LIMIT);

  const hasMore = data.length > clampedLimit;
  const results = hasMore ? data.slice(0, clampedLimit) : data;

  let nextCursor: string | null = null;
  if (hasMore && results.length > 0) {
    const lastItem = results[results.length - 1] as Record<string, unknown>;
    const cursorValues: Record<string, unknown> = {};

    cursorFields.forEach(field => {
      if (field in lastItem) {
        cursorValues[field] = lastItem[field];
      }
    });

    nextCursor = encodeCursor(cursorValues, cursorFields);
  }

  return {
    data: results,
    nextCursor,
    hasMore
  };
}