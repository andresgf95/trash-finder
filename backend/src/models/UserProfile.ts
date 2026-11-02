import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';

interface UserProfileAttributes {
  id: number;
  userId: number;
  profileImageId: number | null;
  theme: 'light' | 'dark';
  customization: Record<string, unknown>;
  notificationPreferences: Record<string, boolean>;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface UserProfileCreationAttributes extends Optional<
  UserProfileAttributes,
  | 'id'
  | 'profileImageId'
  | 'theme'
  | 'customization'
  | 'notificationPreferences'
  | 'createdAt'
  | 'updatedAt'
  | 'deletedAt'
> {}

export class UserProfile
  extends Model<UserProfileAttributes, UserProfileCreationAttributes>
  implements UserProfileAttributes
{
  declare id: number;
  declare userId: number;
  declare profileImageId: number | null;
  declare theme: 'light' | 'dark';
  declare customization: Record<string, unknown>;
  declare notificationPreferences: Record<string, boolean>;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly user?: User;
  declare readonly profileImage?: import('./File').File;
}

UserProfile.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    profileImageId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'profile_image_id',
      references: {
        model: 'files',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    theme: {
      type: DataTypes.ENUM('light', 'dark'),
      defaultValue: 'light',
      allowNull: false,
    },
    customization: {
      type: DataTypes.JSONB,
      defaultValue: {},
      allowNull: false,
    },
    notificationPreferences: {
      type: DataTypes.JSONB,
      defaultValue: {},
      allowNull: false,
      field: 'notification_preferences',
    },
  },
  {
    sequelize,
    tableName: 'user_profiles',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [{ unique: true, fields: ['user_id'] }],
  }
);
