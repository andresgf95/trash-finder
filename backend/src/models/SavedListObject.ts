import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { SavedList } from './SavedList';
import type { Object } from './Object';

interface SavedListObjectAttributes {
  id: number;
  savedListId: number;
  objectId: number;
  createdAt?: Date;
}

interface SavedListObjectCreationAttributes extends Optional<
  SavedListObjectAttributes,
  'id' | 'createdAt'
> {}

export class SavedListObject
  extends Model<SavedListObjectAttributes, SavedListObjectCreationAttributes>
  implements SavedListObjectAttributes
{
  declare id: number;
  declare savedListId: number;
  declare objectId: number;
  declare readonly createdAt: Date;

  declare readonly savedList?: SavedList;
  declare readonly object?: Object;
}

SavedListObject.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    savedListId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'saved_list_id',
      references: {
        model: 'saved_lists',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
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
  },
  {
    sequelize,
    tableName: 'saved_list_objects',
    underscored: true,
    timestamps: true,
    paranoid: false,
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['saved_list_id', 'object_id'] },
      { fields: ['saved_list_id'] },
      { fields: ['object_id'] },
    ],
  }
);
