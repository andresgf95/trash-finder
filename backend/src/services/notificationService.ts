import { Notification, UserProfile } from '@models';
import type { NotificationType } from '@models/Notification';
import type { Transaction } from 'sequelize';
import { Op } from 'sequelize';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';

export const notificationService = {
  async create(
    userId: number,
    type: NotificationType,
    title: string,
    message: string,
    swapId: number | null = null,
    transaction?: Transaction
  ) {
    const profile = await UserProfile.findOne({ where: { userId }, transaction });
    const rawPreferences = profile?.notificationPreferences ?? {};
    const preferences =
      typeof rawPreferences === 'string'
        ? (JSON.parse(rawPreferences) as Record<string, boolean>)
        : rawPreferences;
    if (preferences[type] === false) return null;
    return Notification.create({ userId, type, title, message, swapId }, { transaction });
  },

  async listMine(userId: number, cursor?: string, limit = 20) {
    const cursorFields = ['created_at', 'id'] as const;
    const order: Array<[string, 'DESC']> = [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ];
    const pagination = applyCursorPagination({ cursor, limit, cursorFields, order });
    const cursorWhere = buildCursorWhereClause(cursor, cursorFields, order);
    const notifications = await Notification.findAll({
      where: {
        [Op.and]: [{ userId }, ...(cursorWhere ? [cursorWhere] : [])],
      },
      order,
      limit: pagination.limit,
    });

    const data = notifications.slice(0, limit);
    const hasMore = notifications.length > limit;
    const lastNotification = data[data.length - 1];
    return {
      data,
      hasMore,
      nextCursor:
        hasMore && lastNotification
          ? encodeCursor(
              { created_at: lastNotification.createdAt, id: lastNotification.id },
              cursorFields
            )
          : null,
    };
  },

  async unreadCount(userId: number) {
    return Notification.count({ where: { userId, readAt: { [Op.is]: null } } });
  },

  async markRead(userId: number, id: number) {
    const notification = await Notification.findOne({ where: { id, userId } });
    if (!notification) return null;
    if (!notification.readAt) {
      notification.readAt = new Date();
      await notification.save();
    }
    return notification;
  },

  async markAllRead(userId: number) {
    const [updated] = await Notification.update(
      { readAt: new Date() },
      { where: { userId, readAt: { [Op.is]: null } } }
    );
    return updated;
  },
};
