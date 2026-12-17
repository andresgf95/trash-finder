import type { QueryInterface } from 'sequelize';
import { DataTypes, QueryTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    await queryInterface.changeColumn('locations', 'latitude', {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    });
    await queryInterface.changeColumn('locations', 'longitude', {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    });
    await queryInterface.sequelize.query(
      'UPDATE locations SET latitude = ROUND(latitude, 3), longitude = ROUND(longitude, 3) WHERE latitude IS NOT NULL AND longitude IS NOT NULL'
    );
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    const rows = await queryInterface.sequelize.query<{ count: number | string }>(
      'SELECT COUNT(*) AS count FROM locations WHERE latitude IS NULL OR longitude IS NULL',
      { type: QueryTypes.SELECT }
    );
    if (Number(rows[0]?.count ?? 0) > 0) {
      throw new Error(
        'Cannot require coordinates while locations without coordinates exist; add coordinates before reverting this migration.'
      );
    }

    await queryInterface.changeColumn('locations', 'latitude', {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
    });
    await queryInterface.changeColumn('locations', 'longitude', {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
    });
  },
};
