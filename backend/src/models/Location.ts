import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { Object } from './Object';

interface LocationAttributes {
  id: number;
  objectId: number;
  description: string;
  latitude: number | null;
  longitude: number | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface LocationCreationAttributes extends Optional<
  LocationAttributes,
  'id' | 'createdAt' | 'updatedAt' | 'deletedAt'
> {}

export class Location
  extends Model<LocationAttributes, LocationCreationAttributes>
  implements LocationAttributes
{
  declare id: number;
  declare objectId: number;
  declare description: string;
  declare latitude: number | null;
  declare longitude: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly object?: Object;
}

Location.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    objectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'object_id',
      references: {
        model: 'objects',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
      validate: {
        min: -90,
        max: 90,
      },
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
      validate: {
        min: -180,
        max: 180,
      },
    },
  },
  {
    sequelize,
    tableName: 'locations',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [{ unique: true, fields: ['object_id'] }, { fields: ['latitude', 'longitude'] }],
  }
);
