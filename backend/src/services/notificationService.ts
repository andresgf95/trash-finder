import { Notification, UserProfile } from '@models';
import type { NotificationType } from '@models/Notification';
import type { Transaction } from 'sequelize';
import { Op } from 'sequelize';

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

  async listMine(userId: number) {
    return Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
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
