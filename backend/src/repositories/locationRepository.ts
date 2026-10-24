import { WhereOptions } from 'sequelize';
import { Location } from '@models';
import { BaseRepositoryImpl } from './baseRepository';

export class LocationRepository extends BaseRepositoryImpl<Location> {
  constructor() {
    super(Location);
  }

  async findByObjectId(objectId: number): Promise<Location | null> {
    return this.model.findOne({ where: { objectId } });
  }

  async createLocation(data: {
    objectId: number;
    description: string;
    latitude: number;
    longitude: number;
  }): Promise<Location> {
    return this.model.create(data);
  }

  async updateLocation(
    objectId: number,
    data: {
      description?: string;
      latitude?: number;
      longitude?: number;
    }
  ): Promise<Location | null> {
    const location = await this.findByObjectId(objectId);
    if (!location) return null;

    if (data.description !== undefined) location.description = data.description;
    if (data.latitude !== undefined) location.latitude = data.latitude;
    if (data.longitude !== undefined) location.longitude = data.longitude;

    await location.save();
    return location;
  }

  async upsertLocation(
    objectId: number,
    data: {
      description: string;
      latitude: number;
      longitude: number;
    }
  ): Promise<Location> {
    const existing = await this.findByObjectId(objectId);
    if (existing) {
      return this.updateLocation(objectId, data) as Promise<Location>;
    }
    return this.createLocation({ objectId, ...data });
  }

  async deleteLocation(objectId: number): Promise<boolean> {
    const result = await this.model.destroy({ where: { objectId } });
    return result > 0;
  }
}

export const locationRepository = new LocationRepository();
