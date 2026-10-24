import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';
import type { Object } from './Object';

interface ReportAttributes {
  id: number;
  objectId: number;
  reporterId: number;
  reason: string;
  details: string | null;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewedBy: number | null;
  reviewedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ReportCreationAttributes extends Optional<
  ReportAttributes,
  'id' | 'details' | 'status' | 'reviewedBy' | 'reviewedAt' | 'createdAt' | 'updatedAt'
> {}

export class Report
  extends Model<ReportAttributes, ReportCreationAttributes>
  implements ReportAttributes
{
  declare id: number;
  declare objectId: number;
  declare reporterId: number;
  declare reason: string;
  declare details: string | null;
  declare status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  declare reviewedBy: number | null;
  declare reviewedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly object?: Object;
  declare readonly reporter?: User;
  declare readonly reviewer?: User;
}

Report.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    objectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'object_id',
      references: {
        model: 'objects',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    reporterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'reporter_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [1, 500],
        notEmpty: true,
      },
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'reviewed', 'resolved', 'dismissed'),
      defaultValue: 'pending',
      allowNull: false,
    },
    reviewedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'reviewed_by',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reviewed_at',
    },
  },
  {
    sequelize,
    tableName: 'reports',
    underscored: true,
    timestamps: true,
    paranoid: false,
    indexes: [
      { fields: ['object_id'] },
      { fields: ['reporter_id'] },
      { fields: ['status'] },
      { unique: true, fields: ['object_id', 'reporter_id'] },
    ],
  }
);
