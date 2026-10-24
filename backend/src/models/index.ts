import { User } from './User';
import { UserProfile } from './UserProfile';
import { Object } from './Object';
import { Location } from './Location';
import { File } from './File';
import { SavedList } from './SavedList';
import { SavedListObject } from './SavedListObject';
import { RefreshToken } from './RefreshToken';
import { Report } from './Report';
import { Company } from './Company';
import { Swap } from './Swap';
import { ImpactMetrics } from './ImpactMetrics';
import { Notification } from './Notification';

User.hasOne(UserProfile, {
  foreignKey: 'userId',
  as: 'profile',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
UserProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

User.hasMany(Object, {
  foreignKey: 'userId',
  as: 'objects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Object.belongsTo(User, {
  foreignKey: 'userId',
  as: 'author',
});

Object.hasOne(Location, {
  foreignKey: 'objectId',
  as: 'location',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Location.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object',
});

Object.hasMany(File, {
  foreignKey: 'objectId',
  as: 'files',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
File.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object',
});

User.hasOne(SavedList, {
  foreignKey: 'userId',
  as: 'savedList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SavedList.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

SavedList.belongsToMany(Object, {
  through: SavedListObject,
  foreignKey: 'savedListId',
  otherKey: 'objectId',
  as: 'savedObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Object.belongsToMany(SavedList, {
  through: SavedListObject,
  foreignKey: 'objectId',
  otherKey: 'savedListId',
  as: 'savedInLists',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

SavedList.hasMany(SavedListObject, {
  foreignKey: 'savedListId',
  as: 'savedListObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SavedListObject.belongsTo(SavedList, {
  foreignKey: 'savedListId',
  as: 'savedList',
});

Object.hasMany(SavedListObject, {
  foreignKey: 'objectId',
  as: 'savedListObjects',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SavedListObject.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object',
});

User.hasMany(RefreshToken, {
  foreignKey: 'userId',
  as: 'refreshTokens',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
RefreshToken.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

UserProfile.belongsTo(File, {
  foreignKey: 'profileImageId',
  as: 'profileImage',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
File.hasMany(UserProfile, {
  foreignKey: 'profileImageId',
  as: 'userProfiles',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Object.hasMany(Report, {
  foreignKey: 'objectId',
  as: 'reports',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Report.belongsTo(Object, {
  foreignKey: 'objectId',
  as: 'object',
});

User.hasMany(Report, {
  foreignKey: 'reporterId',
  as: 'reports',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Report.belongsTo(User, {
  foreignKey: 'reporterId',
  as: 'reporter',
});

User.hasMany(Report, {
  foreignKey: 'reviewedBy',
  as: 'reviewedReports',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Report.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer',
});

// Company associations
Company.hasMany(Object, {
  foreignKey: 'companyId',
  as: 'objects',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Object.belongsTo(Company, {
  foreignKey: 'companyId',
  as: 'company',
});

User.hasOne(Company, {
  foreignKey: 'userId',
  as: 'company',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Swap.hasMany(Notification, { foreignKey: 'swapId', as: 'notifications', onDelete: 'SET NULL' });
Notification.belongsTo(Swap, { foreignKey: 'swapId', as: 'swap' });
Company.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Swap associations
User.hasMany(Swap, {
  foreignKey: 'proposerId',
  as: 'proposedSwaps',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Swap.belongsTo(User, {
  foreignKey: 'proposerId',
  as: 'proposer',
});

User.hasMany(Swap, {
  foreignKey: 'receiverId',
  as: 'receivedSwaps',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Swap.belongsTo(User, {
  foreignKey: 'receiverId',
  as: 'receiver',
});

Object.hasMany(Swap, {
  foreignKey: 'offeredObjectId',
  as: 'offeredSwaps',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Swap.belongsTo(Object, {
  foreignKey: 'offeredObjectId',
  as: 'offeredObject',
});

Object.hasMany(Swap, {
  foreignKey: 'wantedObjectId',
  as: 'wantedSwaps',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Swap.belongsTo(Object, {
  foreignKey: 'wantedObjectId',
  as: 'wantedObject',
});

// ImpactMetrics associations
User.hasMany(ImpactMetrics, {
  foreignKey: 'entityId',
  constraints: false,
  scope: { entityType: 'user' },
  as: 'impactMetrics',
});

Company.hasMany(ImpactMetrics, {
  foreignKey: 'entityId',
  constraints: false,
  scope: { entityType: 'company' },
  as: 'impactMetrics',
});

export type { FileMimeType } from './File';
export type { ObjectType } from './Object';
export type { ObjectType as ObjectTypeAlias } from './Object';
export type { ImpactEntityType } from './ImpactMetrics';

export {
  User,
  UserProfile,
  Object,
  Location,
  File,
  SavedList,
  SavedListObject,
  RefreshToken,
  Report,
  Company,
  Swap,
  ImpactMetrics,
  Notification,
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
  Report,
  Company,
  Swap,
  ImpactMetrics,
  Notification,
] as const;

export function associateModels(): void {}
