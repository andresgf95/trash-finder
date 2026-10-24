import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable('impact_metrics', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      entity_type: {
        type: DataTypes.ENUM('user', 'company', 'global'),
        allowNull: false,
        field: 'entity_type',
      },
      entity_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'entity_id',
      },
      period_start: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: 'period_start',
      },
      period_end: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: 'period_end',
      },
      objects_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'objects_count',
      },
      total_kg: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        field: 'total_kg',
      },
      co2e_kg: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        field: 'co2e_kg',
      },
      waste_kg: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        field: 'waste_kg',
      },
      water_liters: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0,
        field: 'water_liters',
      },
      lives_extended_years: {
        type: DataTypes.DECIMAL(8, 2),
        defaultValue: 0,
        field: 'lives_extended_years',
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await queryInterface.addIndex('impact_metrics', ['entity_type', 'entity_id']);
    await queryInterface.addIndex(
      'impact_metrics',
      ['entity_type', 'entity_id', 'period_start', 'period_end'],
      { unique: true }
    );
    await queryInterface.addIndex('impact_metrics', ['period_start', 'period_end']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('impact_metrics', 'impact_metrics_entity_type_entity_id');
    await queryInterface.removeIndex(
      'impact_metrics',
      'impact_metrics_entity_type_entity_id_period_start_period_end'
    );
    await queryInterface.removeIndex('impact_metrics', 'impact_metrics_period_start_period_end');
    await queryInterface.dropTable('impact_metrics');
  },
};
