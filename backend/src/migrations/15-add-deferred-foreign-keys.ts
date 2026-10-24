import type { QueryInterface } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.addConstraint('user_profiles', {
      fields: ['profile_image_id'],
      type: 'foreign key',
      name: 'fk_user_profiles_profile_image',
      references: {
        table: 'files',
        field: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('objects', {
      fields: ['company_id'],
      type: 'foreign key',
      name: 'fk_objects_company',
      references: {
        table: 'companies',
        field: 'id',
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeConstraint('objects', 'fk_objects_company');
    await queryInterface.removeConstraint('user_profiles', 'fk_user_profiles_profile_image');
  },
};
