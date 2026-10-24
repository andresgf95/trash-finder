import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable('notifications', {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      type: {
        type: DataTypes.ENUM(
          'swap_created',
          'swap_accepted',
          'swap_rejected',
          'swap_cancelled',
          'swap_confirmation_pending',
          'swap_completed',
          'swap_expired'
        ),
        allowNull: false,
      },
      title: { type: DataTypes.STRING(160), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      swap_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'swaps', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      read_at: { type: DataTypes.DATE, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    });
    await queryInterface.addIndex('notifications', ['user_id', 'read_at']);
    await queryInterface.addIndex('notifications', ['swap_id']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('notifications', 'notifications_user_id_read_at');
    await queryInterface.removeIndex('notifications', 'notifications_swap_id');
    await queryInterface.dropTable('notifications');
  },
};
