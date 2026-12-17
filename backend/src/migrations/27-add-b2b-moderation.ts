import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addColumn('companies', 'verification_reviewed_by_user_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addColumn('companies', 'verification_reviewed_at', {
      type: DataTypes.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('companies', 'verification_review_note', {
      type: DataTypes.TEXT,
      allowNull: true,
    });
    await queryInterface.sequelize.query(
      `UPDATE companies
       SET verification_status = 'approved'
       WHERE verified = true AND verification_status = 'unrequested'`
    );
    await queryInterface.addColumn('objects', 'moderation_status', {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
    });
    await queryInterface.addColumn('objects', 'moderated_by_user_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addColumn('objects', 'moderated_at', {
      type: DataTypes.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('objects', 'moderation_review_note', {
      type: DataTypes.TEXT,
      allowNull: true,
    });
    await queryInterface.addIndex('objects', ['type', 'moderation_status', 'created_at', 'id'], {
      name: 'idx_objects_moderation_queue',
    });
    await queryInterface.addIndex(
      'companies',
      ['verification_status', 'verification_requested_at', 'id'],
      {
        name: 'idx_companies_verification_queue',
      }
    );
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('companies', 'idx_companies_verification_queue');
    await queryInterface.removeIndex('objects', 'idx_objects_moderation_queue');
    await queryInterface.removeColumn('objects', 'moderation_review_note');
    await queryInterface.removeColumn('objects', 'moderated_at');
    await queryInterface.removeColumn('objects', 'moderated_by_user_id');
    await queryInterface.removeColumn('objects', 'moderation_status');
    await queryInterface.removeColumn('companies', 'verification_review_note');
    await queryInterface.removeColumn('companies', 'verification_reviewed_at');
    await queryInterface.removeColumn('companies', 'verification_reviewed_by_user_id');
  },
};
