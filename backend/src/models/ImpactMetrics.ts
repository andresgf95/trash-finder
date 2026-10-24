import type { Optional } from 'sequelize';
import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

export type ImpactEntityType = 'user' | 'company' | 'global';

export interface ImpactMetricsAttributes {
  id: number;
  entityType: ImpactEntityType;
  entityId: number;
  periodStart: Date;
  periodEnd: Date;
  objectsCount: number;
  totalKg: number;
  co2eKg: number;
  wasteKg: number;
  waterLiters: number;
  livesExtendedYears: number;
  createdAt?: Date;
}

interface ImpactMetricsCreationAttributes extends Optional<
  ImpactMetricsAttributes,
  | 'id'
  | 'objectsCount'
  | 'totalKg'
  | 'co2eKg'
  | 'wasteKg'
  | 'waterLiters'
  | 'livesExtendedYears'
  | 'createdAt'
> {}

export class ImpactMetrics
  extends Model<ImpactMetricsAttributes, ImpactMetricsCreationAttributes>
  implements ImpactMetricsAttributes
{
  declare id: number;
  declare entityType: ImpactEntityType;
  declare entityId: number;
  declare periodStart: Date;
  declare periodEnd: Date;
  declare objectsCount: number;
  declare totalKg: number;
  declare co2eKg: number;
  declare wasteKg: number;
  declare waterLiters: number;
  declare livesExtendedYears: number;
  declare readonly createdAt: Date;
}

ImpactMetrics.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    entityType: {
      type: DataTypes.ENUM('user', 'company', 'global'),
      allowNull: false,
      field: 'entity_type',
    },
    entityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'entity_id',
    },
    periodStart: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'period_start',
    },
    periodEnd: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'period_end',
    },
    objectsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'objects_count',
    },
    totalKg: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'total_kg',
    },
    co2eKg: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'co2e_kg',
    },
    wasteKg: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'waste_kg',
    },
    waterLiters: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: 'water_liters',
    },
    livesExtendedYears: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0,
      field: 'lives_extended_years',
    },
  },
  {
    sequelize,
    modelName: 'ImpactMetrics',
    tableName: 'impact_metrics',
    underscored: true,
    timestamps: true,
    paranoid: false,
    indexes: [
      { fields: ['entity_type', 'entity_id'] },
      { unique: true, fields: ['entity_type', 'entity_id', 'period_start', 'period_end'] },
      { fields: ['period_start', 'period_end'] },
    ],
  }
);

export { ImpactMetrics as ImpactMetricsModel };
