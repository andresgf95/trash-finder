import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('users', 'role', {
      type: DataTypes.ENUM('user', 'moderator', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    });
    await queryInterface.addColumn('companies', 'verification_status', {
      type: DataTypes.ENUM('unrequested', 'pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'unrequested',
    });
    await queryInterface.addColumn('companies', 'verification_requested_at', {
      type: DataTypes.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('companies', 'verified_by_user_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addIndex('companies', ['verification_status']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('companies', 'companies_verification_status');
    await queryInterface.removeColumn('companies', 'verified_by_user_id');
    await queryInterface.removeColumn('companies', 'verification_requested_at');
    await queryInterface.removeColumn('companies', 'verification_status');
    await queryInterface.removeColumn('users', 'role');
  },
};
