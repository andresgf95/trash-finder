import type { IncludeOptions } from 'sequelize';
import { Op, WhereOptions } from 'sequelize';
import { File, UserProfile, Object } from '@models';
import { BaseRepositoryImpl } from './baseRepository';
import type { FileMimeType } from '@models/File';

const fileInclude: IncludeOptions[] = [
  {
    association: 'object',
    required: false,
  },
];

export class FileRepository extends BaseRepositoryImpl<File> {
  constructor() {
    super(File);
  }

  async findByIdWithObject(id: number): Promise<File | null> {
    return this.model.findByPk(id, { include: fileInclude });
  }

  async findByObjectId(objectId: number): Promise<File[]> {
    return this.model.findAll({
      where: { objectId },
      order: [['created_at', 'ASC']],
    });
  }

  async createFile(data: {
    objectId: number | null;
    filename: string;
    originalName: string;
    mimeType: FileMimeType;
    size: number;
    path: string;
  }): Promise<File> {
    return this.model.create(data);
  }

  async createFiles(
    files: Array<{
      objectId: number;
      filename: string;
      originalName: string;
      mimeType: FileMimeType;
      size: number;
      path: string;
    }>
  ): Promise<File[]> {
    return this.model.bulkCreate(files);
  }

  async updateFile(
    id: number,
    data: {
      filename?: string;
      originalName?: string;
      mimeType?: FileMimeType;
      size?: number;
      path?: string;
      objectId?: number | null;
    }
  ): Promise<File | null> {
    return this.update(id, data);
  }

  async deleteFile(id: number): Promise<boolean> {
    return this.delete(id);
  }

  async deleteFilesByObjectId(objectId: number): Promise<number> {
    const result = await this.model.destroy({
      where: { objectId },
    });
    return result;
  }

  async findProfileImages(ids: number[]): Promise<File[]> {
    const profiles = await UserProfile.findAll({
      where: {
        profileImageId: { [Op.in]: ids },
      },
      attributes: ['profileImageId'],
    });
    const imageIds = profiles.map(p => p.profileImageId).filter(Boolean) as number[];
    if (imageIds.length === 0) return [];
    return this.model.findAll({ where: { id: { [Op.in]: imageIds } } });
  }

  async findByIds(ids: number[]): Promise<File[]> {
    if (ids.length === 0) return [];
    return this.model.findAll({ where: { id: { [Op.in]: ids } } });
  }
}

export const fileRepository = new FileRepository();
