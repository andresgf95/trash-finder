import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable('companies', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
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
      logo_url: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'logo_url',
      },
      website_url: {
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
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'verified_at',
      },
      pro_plan: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'pro_plan',
      },
      pro_expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'pro_expires_at',
      },
      rsc_certificates: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'rsc_certificates',
      },
      total_donated_kg: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        field: 'total_donated_kg',
      },
      total_co2e_kg: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        field: 'total_co2e_kg',
      },
      total_objects: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'total_objects',
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await queryInterface.addIndex('companies', ['slug'], { unique: true });
    await queryInterface.addIndex('companies', ['verified']);
    await queryInterface.addIndex('companies', ['pro_plan']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('companies', 'companies_slug');
    await queryInterface.removeIndex('companies', 'companies_verified');
    await queryInterface.removeIndex('companies', 'companies_pro_plan');
    await queryInterface.dropTable('companies');
  },
};
