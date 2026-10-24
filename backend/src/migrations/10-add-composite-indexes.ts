import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    // Composite index for objects feed queries (user_id + created_at)
    await queryInterface.addIndex('objects', ['user_id', 'created_at'], {
      name: 'idx_objects_user_created',
    });

    // Composite index for location-based searches
    await queryInterface.addIndex('locations', ['latitude', 'longitude'], {
      name: 'idx_locations_lat_lng',
    });

    // Composite index for refresh token cleanup queries
    await queryInterface.addIndex('refresh_tokens', ['user_id', 'expires_at'], {
      name: 'idx_refresh_tokens_user_expires',
    });

    // Composite index for saved list queries
    await queryInterface.addIndex('saved_list_objects', ['saved_list_id', 'created_at'], {
      name: 'idx_saved_list_objects_list_created',
    });

    // Composite index for reports by object and status
    await queryInterface.addIndex('reports', ['object_id', 'status'], {
      name: 'idx_reports_object_status',
    });
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('objects', 'idx_objects_user_created');
    await queryInterface.removeIndex('locations', 'idx_locations_lat_lng');
    await queryInterface.removeIndex('refresh_tokens', 'idx_refresh_tokens_user_expires');
    await queryInterface.removeIndex('saved_list_objects', 'idx_saved_list_objects_list_created');
    await queryInterface.removeIndex('reports', 'idx_reports_object_status');
  },
};
