import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    const columns = await queryInterface.describeTable('swaps');

    if (!columns.created_at) {
      await queryInterface.addColumn('swaps', 'created_at', {
        type: DataTypes.DATE,
        allowNull: true,
      });
    }

    if (!columns.updated_at) {
      await queryInterface.addColumn('swaps', 'updated_at', {
        type: DataTypes.DATE,
        allowNull: true,
      });
    }

    await queryInterface.sequelize.query(
      'UPDATE swaps SET created_at = proposed_at WHERE created_at IS NULL'
    );
    await queryInterface.sequelize.query(
      'UPDATE swaps SET updated_at = proposed_at WHERE updated_at IS NULL'
    );
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    const columns = await queryInterface.describeTable('swaps');

    if (columns.updated_at) {
      await queryInterface.removeColumn('swaps', 'updated_at');
    }

    if (columns.created_at) {
      await queryInterface.removeColumn('swaps', 'created_at');
    }
  },
};
