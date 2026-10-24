import type { QueryInterface } from 'sequelize';
import { DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.createTable('saved_list_objects', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      saved_list_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'saved_lists',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      object_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'objects',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });

    await queryInterface.addIndex('saved_list_objects', ['saved_list_id', 'object_id'], {
      unique: true,
    });
    await queryInterface.addIndex('saved_list_objects', ['saved_list_id']);
    await queryInterface.addIndex('saved_list_objects', ['object_id']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.dropTable('saved_list_objects');
  },
};
