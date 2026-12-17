import type { QueryInterface } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addIndex('swaps', ['proposer_id', 'proposed_at', 'id'], {
      name: 'idx_swaps_proposer_proposed_id',
    });
    await queryInterface.addIndex('swaps', ['receiver_id', 'proposed_at', 'id'], {
      name: 'idx_swaps_receiver_proposed_id',
    });
    await queryInterface.addIndex('notifications', ['user_id', 'created_at', 'id'], {
      name: 'idx_notifications_user_created_id',
    });
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('notifications', 'idx_notifications_user_created_id');
    await queryInterface.removeIndex('swaps', 'idx_swaps_receiver_proposed_id');
    await queryInterface.removeIndex('swaps', 'idx_swaps_proposer_proposed_id');
  },
};
