import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('user_profiles', 'notification_preferences', {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    });
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeColumn('user_profiles', 'notification_preferences');
  },
};
