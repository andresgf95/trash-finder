import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable('swaps', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      proposer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'proposer_id',
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      receiver_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'receiver_id',
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      offered_object_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'offered_object_id',
        references: {
          model: 'objects',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      wanted_object_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'wanted_object_id',
        references: {
          model: 'objects',
          key: 'id',
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      wanted_description: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'wanted_description',
      },
      wanted_tags: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'wanted_tags',
      },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'completed', 'cancelled'),
        defaultValue: 'pending',
        allowNull: false,
        field: 'status',
      },
      proposed_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'proposed_at',
      },
      accepted_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'accepted_at',
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'completed_at',
      },
      chat_thread_id: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'chat_thread_id',
      },
    });

    await queryInterface.addIndex('swaps', ['proposer_id']);
    await queryInterface.addIndex('swaps', ['receiver_id']);
    await queryInterface.addIndex('swaps', ['offered_object_id']);
    await queryInterface.addIndex('swaps', ['wanted_object_id']);
    await queryInterface.addIndex('swaps', ['status']);
    await queryInterface.addIndex('swaps', ['proposed_at']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('swaps', 'swaps_proposer_id');
    await queryInterface.removeIndex('swaps', 'swaps_receiver_id');
    await queryInterface.removeIndex('swaps', 'swaps_offered_object_id');
    await queryInterface.removeIndex('swaps', 'swaps_wanted_object_id');
    await queryInterface.removeIndex('swaps', 'swaps_status');
    await queryInterface.removeIndex('swaps', 'swaps_proposed_at');
    await queryInterface.dropTable('swaps');
  },
};
