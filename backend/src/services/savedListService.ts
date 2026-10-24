import { Object, User } from '@models';
import { savedListRepository } from '@repositories/savedListRepository';
import { objectRepository } from '@repositories/objectRepository';
import { NotFoundError, ConflictError, ValidationError } from '@middlewares/errorHandler';
import { KARMA_RULES } from '@utils/constants';

export interface SavedObjectData {
  id: number;
  title: string;
  description: string;
  createdAt: Date;
  author: {
    id: number;
    userName: string;
    profileImage: {
      id: number;
      filename: string;
      path: string;
      mimeType: string;
      originalName: string;
    } | null;
  };
  location: {
    id: number;
    description: string;
    latitude: number;
    longitude: number;
  } | null;
  files: Array<{
    id: number;
    filename: string;
    path: string;
    mimeType: string;
    originalName: string;
  }>;
  savedAt: Date;
}

export class SavedListService {
  async getSavedList(userId: number): Promise<SavedObjectData[]> {
    const result = await savedListRepository.getObjects(userId, { cursor: undefined, limit: 100 });

    return result.data.map(obj => this.mapToSavedObjectData(obj, undefined));
  }

  async getSavedListPaginated(userId: number, cursor: string | undefined, limit: number) {
    return savedListRepository.getObjects(userId, { cursor, limit });
  }

  async addToSavedList(userId: number, objectId: number): Promise<SavedObjectData> {
    const object = await objectRepository.findById(objectId);

    if (!object) {
      throw new NotFoundError('Obxeto non atopado');
    }

    if (object.userId === userId) {
      throw new ValidationError('Non podes gardar os teus proprios obxectos');
    }

    await savedListRepository.addObject(userId, objectId);

    await objectRepository.incrementKarma(object.userId, KARMA_RULES.OBJECT_SAVED_BY_OTHER);

    const author = await User.findByPk(object.userId, {
      include: [
        {
          association: 'profile',
          attributes: ['profileImageId'],
          include: [
            {
              association: 'profileImage',
              attributes: ['id', 'filename', 'path', 'mimeType', 'originalName'],
              required: false,
            },
          ],
          required: false,
        },
      ],
    });

    return this.mapToSavedObjectData(object, new Date(), author);
  }

  async removeFromSavedList(userId: number, objectId: number): Promise<void> {
    const deleted = await savedListRepository.removeObject(userId, objectId);

    if (!deleted) {
      throw new NotFoundError('Obxeto non atopado na túa lista de gardados');
    }
  }

  async isSaved(userId: number, objectId: number): Promise<boolean> {
    return savedListRepository.isSaved(userId, objectId);
  }

  private mapToSavedObjectData(object: any, savedAt?: Date, author?: any): SavedObjectData {
    return {
      id: object.id,
      title: object.title,
      description: object.description,
      createdAt: object.createdAt,
      author: {
        id: object.author.id,
        userName: object.author.userName,
        profileImage: author?.profile?.profileImage || object.author.profile?.profileImage || null,
      },
      location: object.location
        ? {
            id: object.location.id,
            description: object.location.description,
            latitude: Number(object.location.latitude),
            longitude: Number(object.location.longitude),
          }
        : null,
      files: (object.files ?? []).map((f: any) => ({
        id: f.id,
        filename: f.filename,
        path: f.path,
        mimeType: f.mimeType,
        originalName: f.originalName,
      })),
      savedAt: savedAt || new Date(),
    };
  }
}

export const savedListService = new SavedListService();
