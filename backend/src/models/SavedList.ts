import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';

interface SavedListAttributes {
  id: number;
  userId: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface SavedListCreationAttributes extends Optional<
  SavedListAttributes,
  'id' | 'createdAt' | 'updatedAt' | 'deletedAt'
> {}

export class SavedList
  extends Model<SavedListAttributes, SavedListCreationAttributes>
  implements SavedListAttributes
{
  declare id: number;
  declare userId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly user?: User;
  declare readonly savedObjects?: import('./Object').Object[];
  declare readonly savedListObjects?: import('./SavedListObject').SavedListObject[];
}

SavedList.init(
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
  },
  {
    sequelize,
    tableName: 'saved_lists',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [{ unique: true, fields: ['user_id'] }],
  }
);
