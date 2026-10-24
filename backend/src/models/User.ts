import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

interface UserAttributes {
  id: number;
  userName: string;
  email: string;
  passwordHash: string;
  karma: number;
  tokenVersion: number;
  role: 'user' | 'moderator' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

interface UserCreationAttributes extends Optional<
  UserAttributes,
  'id' | 'karma' | 'tokenVersion' | 'role' | 'createdAt' | 'updatedAt' | 'deletedAt'
> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: number;
  declare userName: string;
  declare email: string;
  declare passwordHash: string;
  declare karma: number;
  declare tokenVersion: number;
  declare role: 'user' | 'moderator' | 'admin';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;

  declare readonly profile?: import('./UserProfile').UserProfile;
  declare readonly objects?: import('./Object').Object[];
  declare readonly savedList?: import('./SavedList').SavedList;
  declare readonly refreshTokens?: import('./RefreshToken').RefreshToken[];
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userName: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      field: 'user_name',
      validate: {
        len: [3, 30],
        notEmpty: true,
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'password_hash',
    },
    karma: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    tokenVersion: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'token_version',
    },
    role: {
      type: DataTypes.ENUM('user', 'moderator', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    },
  },
  {
    sequelize,
    tableName: 'users',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      { unique: true, fields: ['user_name'] },
      { unique: true, fields: ['email'] },
    ],
  }
);
