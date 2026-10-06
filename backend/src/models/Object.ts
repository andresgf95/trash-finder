import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { User } from './User';

interface ObjectAttributes {
  id: number;
  title: string;
  description: string;
  userId: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface ObjectCreationAttributes extends Optional<ObjectAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

class ObjectModel extends Model<ObjectAttributes, ObjectCreationAttributes> implements ObjectAttributes {
  declare id: number;
  declare title: string;
  declare description: string;
  declare userId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly author?: User;
  declare readonly location?: import('./Location').Location;
  declare readonly files?: import('./File').File[];
  declare readonly savedInLists?: import('./SavedList').SavedList[];
}

ObjectModel.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [1, 100],
      notEmpty: true
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  }
}, {
  sequelize,
  modelName: 'Object',
  tableName: 'objects',
  underscored: true,
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['created_at'] },
    { fields: ['deleted_at'] }
  ]
});

export { ObjectModel as Object };