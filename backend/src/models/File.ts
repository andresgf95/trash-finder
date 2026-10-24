import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { Object } from './Object';

export type FileMimeType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';

interface FileAttributes {
  id: number;
  objectId: number | null;
  filename: string;
  originalName: string;
  mimeType: FileMimeType;
  size: number;
  path: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface FileCreationAttributes extends Optional<
  FileAttributes,
  'id' | 'objectId' | 'createdAt' | 'updatedAt' | 'deletedAt'
> {}

export class File extends Model<FileAttributes, FileCreationAttributes> implements FileAttributes {
  declare id: number;
  declare objectId: number | null;
  declare filename: string;
  declare originalName: string;
  declare mimeType: FileMimeType;
  declare size: number;
  declare path: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly object?: Object;
  declare readonly userProfiles?: import('./UserProfile').UserProfile[];

  // Sequelize association methods
  declare getObject: () => Promise<Object | null>;
  declare setObject: (object: Object | null) => Promise<void>;
  declare createObject: (attributes: any) => Promise<Object>;
}

File.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    objectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'object_id',
      references: {
        model: 'objects',
        key: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    filename: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    originalName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'original_name',
      validate: {
        notEmpty: true,
      },
    },
    mimeType: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'mime_type',
      validate: {
        isIn: [['image/jpeg', 'image/png', 'image/webp', 'image/gif']],
      },
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 10485760,
      },
    },
    path: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    sequelize,
    tableName: 'files',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [{ fields: ['object_id'] }, { fields: ['mime_type'] }],
  }
);
