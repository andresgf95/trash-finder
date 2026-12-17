import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('objects', 'category', {
      type: DataTypes.STRING(50),
      allowNull: true,
    });
    await queryInterface.addColumn('objects', 'expiry_date', {
      type: DataTypes.DATEONLY,
      allowNull: true,
    });
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeColumn('objects', 'expiry_date');
    await queryInterface.removeColumn('objects', 'category');
  },
};
