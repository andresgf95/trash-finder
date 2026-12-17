import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';

export type ObjectType = 'street_find' | 'giveaway' | 'swap' | 'business_excess';
export type ObjectAvailability = 'available' | 'reserved' | 'transferred';

export interface BaseObjectAttributes {
  id: number;
  type: ObjectType;
  availability: ObjectAvailability;
  title: string;
  description: string;
  userId: number;
  swapWantedDescription: string | null;
  swapWantedTags: string[] | null;
  pickupAddress: string | null;
  pickupInstructions: string | null;
  companyId: number | null;
  category: string | null;
  expiryDate: Date | null;
  estimatedWeightKg: number | null;
  estimatedCo2eKg: number | null;
  impactCalculatedAt: Date | null;
  transferredAt: Date | null;
  moderationStatus: 'pending' | 'approved' | 'rejected';
  moderatedByUserId: number | null;
  moderatedAt: Date | null;
  moderationReviewNote: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export interface StreetFindAttributes extends BaseObjectAttributes {
  type: 'street_find';
}

export interface GiveawayAttributes extends BaseObjectAttributes {
  type: 'giveaway';
  pickupAddress: string | null;
  pickupInstructions: string | null;
  availableFrom: Date;
  availableUntil: Date | null;
}

export interface SwapItemAttributes {
  objectId: number;
  title: string;
  description: string;
  images: string[];
}

export interface SwapWantedAttributes {
  description: string | null;
  tags: string[];
}

export interface SwapAttributes extends BaseObjectAttributes {
  type: 'swap';
  offered: SwapItemAttributes;
  wanted: SwapWantedAttributes;
  status: 'pending' | 'matched' | 'completed' | 'cancelled';
}

export interface BusinessExcessAttributes extends BaseObjectAttributes {
  type: 'business_excess';
  companyId: number;
  category: 'stock' | 'furniture' | 'materials' | 'packaging' | 'other';
  expiryDate: Date | null;
}

export type ObjectAttributes =
  StreetFindAttributes | GiveawayAttributes | SwapAttributes | BusinessExcessAttributes;

interface ObjectCreationAttributes extends Optional<
  ObjectAttributes,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'deletedAt'
  | 'availability'
  | 'companyId'
  | 'category'
  | 'expiryDate'
  | 'estimatedWeightKg'
  | 'estimatedCo2eKg'
  | 'impactCalculatedAt'
  | 'transferredAt'
  | 'moderationStatus'
  | 'moderatedByUserId'
  | 'moderatedAt'
  | 'moderationReviewNote'
  | 'type'
> {}

export class ObjectModel
  extends Model<ObjectAttributes, ObjectCreationAttributes>
  implements BaseObjectAttributes
{
  declare id: number;
  declare type: ObjectType;
  declare availability: ObjectAvailability;
  declare title: string;
  declare description: string;
  declare userId: number;
  declare swapWantedDescription: string | null;
  declare swapWantedTags: string[] | null;
  declare pickupAddress: string | null;
  declare pickupInstructions: string | null;
  declare companyId: number | null;
  declare estimatedWeightKg: number | null;
  declare estimatedCo2eKg: number | null;
  declare impactCalculatedAt: Date | null;
  declare transferredAt: Date | null;
  declare moderationStatus: 'pending' | 'approved' | 'rejected';
  declare moderatedByUserId: number | null;
  declare moderatedAt: Date | null;
  declare moderationReviewNote: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly author?: User;
  declare readonly location?: import('./Location').Location;
  declare readonly files?: import('./File').File[];
  declare readonly savedInLists?: import('./SavedList').SavedList[];
  declare readonly company?: import('./Company').Company;
  declare readonly swap?: import('./Swap').Swap;
  declare isSaved?: boolean;

  declare availableFrom: Date | null;
  declare availableUntil: Date | null;
  declare offered: SwapItemAttributes | null;
  declare wanted: SwapWantedAttributes | null;
  declare status: SwapAttributes['status'] | null;
  declare category: string | null;
  declare expiryDate: Date | null;
}

ObjectModel.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    type: {
      type: DataTypes.ENUM('street_find', 'giveaway', 'swap', 'business_excess'),
      allowNull: false,
      defaultValue: 'street_find',
      validate: {
        isIn: [['street_find', 'giveaway', 'swap', 'business_excess']],
      },
    },
    availability: {
      type: DataTypes.ENUM('available', 'reserved', 'transferred'),
      allowNull: false,
      defaultValue: 'available',
      validate: {
        isIn: [['available', 'reserved', 'transferred']],
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [1, 100],
        notEmpty: true,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    swapWantedDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'swap_wanted_description',
    },
    swapWantedTags: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'swap_wanted_tags',
    },
    pickupAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'pickup_address',
    },
    pickupInstructions: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'pickup_instructions',
    },
    companyId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'company_id',
      references: {
        model: 'companies',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        isIn: [['stock', 'furniture', 'materials', 'packaging', 'other']],
      },
    },
    expiryDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'expiry_date',
    },
    estimatedWeightKg: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
      field: 'estimated_weight_kg',
    },
    estimatedCo2eKg: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      field: 'estimated_co2e_kg',
    },
    impactCalculatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'impact_calculated_at',
    },
    transferredAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'transferred_at',
    },
    moderationStatus: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
      field: 'moderation_status',
    },
    moderatedByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'moderated_by_user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    moderatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'moderated_at',
    },
    moderationReviewNote: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'moderation_review_note',
    },
  },
  {
    sequelize,
    modelName: 'ObjectModel',
    tableName: 'objects',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['created_at'] },
      { fields: ['deleted_at'] },
      { fields: ['type'] },
      { fields: ['type', 'created_at'] },
      { fields: ['company_id'] },
      { fields: ['availability', 'transferred_at'] },
    ],
  }
);

// Type guards
export function isStreetFind(obj: unknown): obj is StreetFindAttributes {
  return typeof obj === 'object' && obj !== null && 'type' in obj && obj.type === 'street_find';
}

export function isGiveaway(obj: unknown): obj is GiveawayAttributes {
  return typeof obj === 'object' && obj !== null && 'type' in obj && obj.type === 'giveaway';
}

export function isSwap(obj: unknown): obj is SwapAttributes {
  return typeof obj === 'object' && obj !== null && 'type' in obj && obj.type === 'swap';
}

export function isBusinessExcess(obj: unknown): obj is BusinessExcessAttributes {
  return typeof obj === 'object' && obj !== null && 'type' in obj && obj.type === 'business_excess';
}

export { ObjectModel as Object };
