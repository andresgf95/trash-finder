import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('objects', 'availability', {
      type: DataTypes.ENUM('available', 'reserved', 'transferred'),
      allowNull: false,
      defaultValue: 'available',
      field: 'availability',
    });

    await queryInterface.addIndex('objects', ['availability']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('objects', 'objects_availability');
    await queryInterface.removeColumn('objects', 'availability');
  },
};
