import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';
import type { Object } from './Object';

export interface SwapOfferedItem {
  objectId: number;
  title: string;
  description: string;
  images: string[];
}

export interface SwapWanted {
  description: string | null;
  tags: string[];
}

export interface SwapAttributes {
  id: number;
  proposerId: number;
  receiverId: number | null;
  offeredObjectId: number;
  wantedObjectId: number | null;
  wantedDescription: string | null;
  wantedTags: string[] | null;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  proposedAt: Date;
  acceptedAt: Date | null;
  proposerConfirmedAt: Date | null;
  receiverConfirmedAt: Date | null;
  completedAt: Date | null;
  chatThreadId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SwapCreationAttributes extends Optional<
  SwapAttributes,
  | 'id'
  | 'receiverId'
  | 'wantedObjectId'
  | 'wantedDescription'
  | 'wantedTags'
  | 'status'
  | 'acceptedAt'
  | 'proposerConfirmedAt'
  | 'receiverConfirmedAt'
  | 'completedAt'
  | 'chatThreadId'
  | 'createdAt'
  | 'updatedAt'
> {}

export class Swap extends Model<SwapAttributes, SwapCreationAttributes> implements SwapAttributes {
  declare id: number;
  declare proposerId: number;
  declare receiverId: number | null;
  declare offeredObjectId: number;
  declare wantedObjectId: number | null;
  declare wantedDescription: string | null;
  declare wantedTags: string[] | null;
  declare status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  declare proposedAt: Date;
  declare acceptedAt: Date | null;
  declare proposerConfirmedAt: Date | null;
  declare receiverConfirmedAt: Date | null;
  declare completedAt: Date | null;
  declare chatThreadId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly proposer?: User;
  declare readonly receiver?: User;
  declare readonly offeredObject?: Object;
  declare readonly wantedObject?: Object;
}

Swap.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    proposerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'proposer_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    receiverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'receiver_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    offeredObjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'offered_object_id',
      references: {
        model: 'objects',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    wantedObjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'wanted_object_id',
      references: {
        model: 'objects',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    wantedDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'wanted_description',
    },
    wantedTags: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'wanted_tags',
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'completed', 'cancelled'),
      defaultValue: 'pending',
      allowNull: false,
    },
    proposedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'proposed_at',
    },
    acceptedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'accepted_at',
    },
    proposerConfirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'proposer_confirmed_at',
    },
    receiverConfirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'receiver_confirmed_at',
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'completed_at',
    },
    chatThreadId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'chat_thread_id',
    },
  },
  {
    sequelize,
    modelName: 'Swap',
    tableName: 'swaps',
    underscored: true,
    timestamps: true,
    paranoid: false,
    indexes: [
      { fields: ['proposer_id'] },
      { fields: ['receiver_id'] },
      { fields: ['proposer_id', 'proposed_at', 'id'] },
      { fields: ['receiver_id', 'proposed_at', 'id'] },
      { fields: ['offered_object_id'] },
      { fields: ['wanted_object_id'] },
      { fields: ['status'] },
      { fields: ['proposed_at'] },
    ],
  }
);

export { Swap as SwapModel };
