import { User } from './User';
import { UserProfile } from './UserProfile';
import { Object } from './Object';
import { Location } from './Location';
import { File } from './File';
import { SavedList } from './SavedList';
import { SavedListObject } from './SavedListObject';
import { RefreshToken } from './RefreshToken';
import { Report } from './Report';

User.hasOne(UserProfile, {
  foreignKey: 'userId',
  as: 'profile',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
UserProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(Object, {
  foreignKey: 'userId',
  as: 'objects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Object.belongsTo(User, {
  foreignKey: 'userId',
  as: 'author'
});

Object.hasOne(Location, {
  foreignKey: 'objectId',
  as: 'location',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Location.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object'
});

Object.hasMany(File, {
  foreignKey: 'objectId',
  as: 'files',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
File.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object'
});

User.hasOne(SavedList, {
  foreignKey: 'userId',
  as: 'savedList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
SavedList.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

SavedList.belongsToMany(Object, {
  through: SavedListObject,
  foreignKey: 'savedListId',
  otherKey: 'objectId',
  as: 'savedObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Object.belongsToMany(SavedList, {
  through: SavedListObject,
  foreignKey: 'objectId',
  otherKey: 'savedListId',
  as: 'savedInLists',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

SavedList.hasMany(SavedListObject, {
  foreignKey: 'savedListId',
  as: 'savedListObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
SavedListObject.belongsTo(SavedList, {
  foreignKey: 'savedListId',
  as: 'savedList'
});

Object.hasMany(SavedListObject, {
  foreignKey: 'objectId',
  as: 'savedListObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
SavedListObject.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object'
});

User.hasMany(RefreshToken, {
  foreignKey: 'userId',
  as: 'refreshTokens',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
RefreshToken.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

UserProfile.belongsTo(File, {
  foreignKey: 'profileImageId',
  as: 'profileImage',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});
File.hasMany(UserProfile, {
  foreignKey: 'profileImageId',
  as: 'userProfiles',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});

Object.hasMany(Report, {
  foreignKey: 'objectId',
  as: 'reports',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Report.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object'
});

User.hasMany(Report, {
  foreignKey: 'reporterId',
  as: 'reports',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Report.belongsTo(User, {
  foreignKey: 'reporterId',
  as: 'reporter'
});

User.hasMany(Report, {
  foreignKey: 'reviewedBy',
  as: 'reviewedReports',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});
Report.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer'
});

export type { FileMimeType } from './File';

export {
  User,
  UserProfile,
  Object,
  Location,
  File,
  SavedList,
  SavedListObject,
  RefreshToken,
  Report
};

export const models = [
  User,
  UserProfile,
  Object,
  Location,
  File,
  SavedList,
  SavedListObject,
  RefreshToken,
  Report
] as const;

export function associateModels(): void {
}