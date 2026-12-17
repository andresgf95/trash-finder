import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';

export interface CompanyAttributes {
  id: number;
  userId: number | null;
  name: string;
  slug: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  description: string | null;
  address: string | null;
  verified: boolean;
  verificationStatus: 'unrequested' | 'pending' | 'approved' | 'rejected';
  verificationRequestedAt: Date | null;
  verifiedByUserId: number | null;
  verifiedAt: Date | null;
  verificationReviewedByUserId: number | null;
  verificationReviewedAt: Date | null;
  verificationReviewNote: string | null;
  proPlan: boolean;
  proExpiresAt: Date | null;
  rscCertificates: RSCCertificate[] | null;
  totalDonatedKg: number;
  totalCo2eKg: number;
  totalObjects: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RSCCertificate {
  id: string;
  period: string;
  objectsDonated: number;
  totalKg: number;
  co2eKg: number;
  issuedAt: string;
  expiresAt: string;
  certificateId: string;
}

interface CompanyCreationAttributes extends Optional<
  CompanyAttributes,
  | 'id'
  | 'userId'
  | 'logoUrl'
  | 'websiteUrl'
  | 'description'
  | 'address'
  | 'verified'
  | 'verifiedAt'
  | 'proPlan'
  | 'proExpiresAt'
  | 'rscCertificates'
  | 'totalDonatedKg'
  | 'totalCo2eKg'
  | 'totalObjects'
  | 'createdAt'
  | 'updatedAt'
> {}

export class Company
  extends Model<CompanyAttributes, CompanyCreationAttributes>
  implements CompanyAttributes
{
  declare id: number;
  declare userId: number | null;
  declare name: string;
  declare slug: string;
  declare logoUrl: string | null;
  declare websiteUrl: string | null;
  declare description: string | null;
  declare address: string | null;
  declare verified: boolean;
  declare verificationStatus: 'unrequested' | 'pending' | 'approved' | 'rejected';
  declare verificationRequestedAt: Date | null;
  declare verifiedByUserId: number | null;
  declare verifiedAt: Date | null;
  declare verificationReviewedByUserId: number | null;
  declare verificationReviewedAt: Date | null;
  declare verificationReviewNote: string | null;
  declare proPlan: boolean;
  declare proExpiresAt: Date | null;
  declare rscCertificates: RSCCertificate[] | null;
  declare totalDonatedKg: number;
  declare totalCo2eKg: number;
  declare totalObjects: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly objects?: import('./Object').Object[];
  declare readonly user?: User;
}

Company.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    logoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'logo_url',
    },
    websiteUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'website_url',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'verified',
    },
    verificationStatus: {
      type: DataTypes.ENUM('unrequested', 'pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'unrequested',
      field: 'verification_status',
    },
    verificationRequestedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verification_requested_at',
    },
    verifiedByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'verified_by_user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verified_at',
    },
    verificationReviewedByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'verification_reviewed_by_user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    },
    verificationReviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verification_reviewed_at',
    },
    verificationReviewNote: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'verification_review_note',
    },
    proPlan: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'pro_plan',
    },
    proExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'pro_expires_at',
    },
    rscCertificates: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'rsc_certificates',
    },
    totalDonatedKg: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'total_donated_kg',
    },
    totalCo2eKg: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'total_co2e_kg',
    },
    totalObjects: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_objects',
    },
  },
  {
    sequelize,
    modelName: 'Company',
    tableName: 'companies',
    underscored: true,
    timestamps: true,
    paranoid: false,
    indexes: [
      { unique: true, fields: ['slug'] },
      { fields: ['verified'] },
      { fields: ['pro_plan'] },
    ],
  }
);

export { Company as CompanyModel };
