import type { Optional } from 'sequelize';
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export type NotificationType =
  | 'swap_created'
  | 'swap_accepted'
  | 'swap_rejected'
  | 'swap_cancelled'
  | 'swap_confirmation_pending'
  | 'swap_completed'
  | 'swap_expired';

interface NotificationAttributes {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  swapId: number | null;
  readAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface NotificationCreationAttributes extends Optional<
  NotificationAttributes,
  'id' | 'swapId' | 'readAt' | 'createdAt' | 'updatedAt'
> {}

export class Notification
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  declare id: number;
  declare userId: number;
  declare type: NotificationType;
  declare title: string;
  declare message: string;
  declare swapId: number | null;
  declare readAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Notification.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    type: {
      type: DataTypes.ENUM(
        'swap_created',
        'swap_accepted',
        'swap_rejected',
        'swap_cancelled',
        'swap_confirmation_pending',
        'swap_completed',
        'swap_expired'
      ),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(160), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    swapId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'swap_id',
      references: { model: 'swaps', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    readAt: { type: DataTypes.DATE, allowNull: true, field: 'read_at' },
  },
  {
    sequelize,
    modelName: 'Notification',
    tableName: 'notifications',
    underscored: true,
    timestamps: true,
    paranoid: false,
    indexes: [
      { fields: ['user_id', 'read_at'] },
      { fields: ['user_id', 'created_at', 'id'] },
      { fields: ['swap_id'] },
    ],
  }
);

export { Notification as NotificationModel };
