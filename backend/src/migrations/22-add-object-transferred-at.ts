import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('objects', 'transferred_at', {
      type: DataTypes.DATE,
      allowNull: true,
    });
    await queryInterface.addIndex('objects', ['availability', 'transferred_at']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('objects', 'objects_availability_transferred_at');
    await queryInterface.removeColumn('objects', 'transferred_at');
  },
};
