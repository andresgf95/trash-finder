import { parseCursor, encodeCursor, buildCursorWhereClause, applyCursorPagination, getPaginatedResult } from '@utils/pagination';

describe('Pagination Utils', () => {
  describe('parseCursor', () => {
    it('should return null for undefined cursor', () => {
      const result = parseCursor(undefined);
      expect(result).toBeNull();
    });

    it('should return null for empty cursor', () => {
      const result = parseCursor('');
      expect(result).toBeNull();
    });

    it('should parse valid cursor with default fields', () => {
      const cursor = Buffer.from('2024-01-01T00:00:00.000Z|1').toString('base64');
      const result = parseCursor(cursor);

      expect(result).not.toBeNull();
      expect(result!.created_at).toBeInstanceOf(Date);
      expect(result!.id).toBe(1);
    });

    it('should parse valid cursor with custom fields', () => {
      const cursor = Buffer.from('value1|value2').toString('base64');
      const result = parseCursor(cursor, ['field1', 'field2']);

      expect(result).not.toBeNull();
      expect(result!.field1).toBe('value1');
      expect(result!.field2).toBe('value2');
    });

    it('should return null for malformed cursor', () => {
      const result = parseCursor('invalid-base64!');
      expect(result).toBeNull();
    });

    it('should return null for cursor with wrong number of fields', () => {
      const cursor = Buffer.from('only-one-field').toString('base64');
      const result = parseCursor(cursor, ['field1', 'field2']);
      expect(result).toBeNull();
    });
  });

  describe('encodeCursor', () => {
    it('should encode cursor with default fields', () => {
      const values = { created_at: new Date('2024-01-01T00:00:00.000Z'), id: 1 };
      const cursor = encodeCursor(values);

      expect(cursor).toBeDefined();
      const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
      expect(decoded).toContain('2024-01-01T00:00:00.000Z');
      expect(decoded).toContain('1');
    });

    it('should encode cursor with custom fields', () => {
      const values = { field1: 'value1', field2: 42 };
      const cursor = encodeCursor(values, ['field1', 'field2']);

      expect(cursor).toBeDefined();
      const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
      expect(decoded).toBe('value1|42');
    });
  });

  describe('buildCursorWhereClause', () => {
    it('should return null for undefined cursor', () => {
      const result = buildCursorWhereClause(undefined);
      expect(result).toBeNull();
    });

    it('should build where clause for DESC order', () => {
      const cursor = Buffer.from('2024-01-01T00:00:00.000Z|1').toString('base64');
      const result = buildCursorWhereClause(cursor);

      expect(result).not.toBeNull();
      expect(typeof result).toBe('object');
    });

    it('should build where clause for ASC order', () => {
      const cursor = Buffer.from('2024-01-01T00:00:00.000Z|1').toString('base64');
      const result = buildCursorWhereClause(cursor, ['created_at', 'id'], [['created_at', 'ASC'], ['id', 'ASC']]);

      expect(result).not.toBeNull();
      expect(typeof result).toBe('object');
    });
  });

  describe('applyCursorPagination', () => {
    it('should return default pagination options', () => {
      const result = applyCursorPagination({});

      expect(result.limit).toBe(21); // DEFAULT_LIMIT + 1
      expect(result.where).toBeNull();
      expect(result.order).toEqual([['created_at', 'DESC'], ['id', 'DESC']]);
    });

    it('should apply custom limit', () => {
      const result = applyCursorPagination({ limit: 10 });

      expect(result.limit).toBe(11); // limit + 1
    });

    it('should clamp limit to max', () => {
      const result = applyCursorPagination({ limit: 1000 });

      expect(result.limit).toBe(101); // MAX_LIMIT + 1
    });

    it('should apply cursor', () => {
      const cursor = Buffer.from('2024-01-01T00:00:00.000Z|1').toString('base64');
      const result = applyCursorPagination({ cursor });

      expect(result.where).not.toBeNull();
    });

    it('should apply custom order and fields', () => {
      const result = applyCursorPagination({
        order: [['name', 'ASC']],
        cursorFields: ['name']
      });

      expect(result.order).toEqual([['name', 'ASC']]);
    });
  });

  describe('getPaginatedResult', () => {
    it('should return paginated result with hasMore false when data <= limit', () => {
      const data = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const result = getPaginatedResult(data, { limit: 10 });

      expect(result.data).toEqual(data);
      expect(result.hasMore).toBe(false);
      expect(result.nextCursor).toBeNull();
    });

    it('should return paginated result with hasMore true when data > limit', () => {
      const data = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }];
      const result = getPaginatedResult(data, { limit: 3 });

      expect(result.data).toHaveLength(3);
      expect(result.hasMore).toBe(true);
      expect(result.nextCursor).not.toBeNull();
    });

    it('should clamp limit to max', () => {
      const data = Array.from({ length: 100 }, (_, i) => ({ id: i }));
      const result = getPaginatedResult(data, { limit: 1000 });

      expect(result.data.length).toBeLessThanOrEqual(100); // MAX_LIMIT
    });

    it('should encode cursor correctly with custom fields', () => {
      const data = [{ id: 1, created_at: new Date('2024-01-01') }, { id: 2, created_at: new Date('2024-01-02') }];
      const result = getPaginatedResult(data, { limit: 1, cursorFields: ['created_at', 'id'] });

      expect(result.nextCursor).not.toBeNull();
      const decoded = Buffer.from(result.nextCursor!, 'base64').toString('utf-8');
      expect(decoded).toContain('2024-01-01');
    });
  });
});