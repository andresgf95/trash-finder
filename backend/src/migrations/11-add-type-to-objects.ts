import { QueryInterface, DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    // Add type column with enum-like constraint
    await queryInterface.addColumn('objects', 'type', {
      type: DataTypes.ENUM('street_find', 'giveaway', 'swap', 'business_excess'),
      allowNull: false,
      defaultValue: 'street_find',
      field: 'type'
    });

    // Add new fields for all object types
    await queryInterface.addColumn('objects', 'swap_wanted_description', {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'swap_wanted_description'
    });

    await queryInterface.addColumn('objects', 'swap_wanted_tags', {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'swap_wanted_tags'
    });

    await queryInterface.addColumn('objects', 'pickup_address', {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'pickup_address'
    });

    await queryInterface.addColumn('objects', 'pickup_instructions', {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'pickup_instructions'
    });

    await queryInterface.addColumn('objects', 'company_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'company_id',
      references: {
        model: 'companies',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('objects', 'estimated_weight_kg', {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
      field: 'estimated_weight_kg'
    });

    await queryInterface.addColumn('objects', 'estimated_co2e_kg', {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      field: 'estimated_co2e_kg'
    });

    await queryInterface.addColumn('objects', 'impact_calculated_at', {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'impact_calculated_at'
    });

    // Add index for type filtering
    await queryInterface.addIndex('objects', ['type']);
    await queryInterface.addIndex('objects', ['type', 'created_at']);
    await queryInterface.addIndex('objects', ['company_id']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.removeIndex('objects', 'objects_type');
    await queryInterface.removeIndex('objects', 'objects_type_created_at');
    await queryInterface.removeIndex('objects', 'objects_company_id');

    await queryInterface.removeColumn('objects', 'type');
    await queryInterface.removeColumn('objects', 'swap_wanted_description');
    await queryInterface.removeColumn('objects', 'swap_wanted_tags');
    await queryInterface.removeColumn('objects', 'pickup_address');
    await queryInterface.removeColumn('objects', 'pickup_instructions');
    await queryInterface.removeColumn('objects', 'company_id');
    await queryInterface.removeColumn('objects', 'estimated_weight_kg');
    await queryInterface.removeColumn('objects', 'estimated_co2e_kg');
    await queryInterface.removeColumn('objects', 'impact_calculated_at');
  }
};