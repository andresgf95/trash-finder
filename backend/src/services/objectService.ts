import type { ObjectType } from '@models';
import { Object, User, File, Location } from '@models';
import { objectRepository } from '@repositories/objectRepository';
import { fileService } from '@services/fileService';
import { getSequelize } from '@config/database';
import { NotFoundError, AuthorizationError, ValidationError } from '@middlewares/errorHandler';
import { KARMA_RULES, FILE_CONSTRAINTS } from '@utils/constants';
import { detectImageMimeType, extensionForMimeType } from '@utils/fileValidation';
import { v4 as uuidv4 } from 'uuid';
import { getEnv } from '@config/env';

const env = getEnv();
const sequelize = getSequelize();

export interface CreateObjectData {
  type: ObjectType;
  title: string;
  description: string;
  userId: number;
  location: {
    description: string;
    latitude: number;
    longitude: number;
  };
  files: Express.Multer.File[];
}

export interface UpdateObjectData {
  title?: string;
  description?: string;
  location?: {
    description: string;
    latitude: number;
    longitude: number;
  };
}

export interface SearchFeedOptions {
  cursor?: string;
  limit: number;
  userId?: number;
  query?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  tags?: string[];
}

export interface ObjectFeedItem {
  id: number;
  type: ObjectType;
  title: string;
  description: string;
  createdAt: Date;
  author: {
    id: number;
    userName: string;
    profileImage?: {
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
  isSaved?: boolean;
}

export class ObjectService {
  async getFeed(
    cursor: string | undefined,
    limit: number,
    userId?: number
  ): Promise<{
    objects: ObjectFeedItem[];
    nextCursor: string | null;
    hasMore: boolean;
  }> {
    const result = await objectRepository.findFeed({ cursor, limit, userId });

    const objects: ObjectFeedItem[] = result.data.map(obj => this.mapToFeedItem(obj, userId));

    return {
      objects,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    };
  }

  async searchFeed(options: SearchFeedOptions): Promise<{
    objects: ObjectFeedItem[];
    nextCursor: string | null;
    hasMore: boolean;
  }> {
    const result = await objectRepository.searchFeed(options);

    const objects: ObjectFeedItem[] = result.data.map(obj =>
      this.mapToFeedItem(obj, options.userId)
    );

    return {
      objects,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    };
  }

  async getById(id: number, userId?: number): Promise<ObjectFeedItem> {
    const object = await objectRepository.findById(id, userId);

    if (!object) {
      throw new NotFoundError('Obxeto non atopado');
    }

    return this.mapToFeedItem(object, userId);
  }

  async create(data: CreateObjectData): Promise<ObjectFeedItem> {
    if (data.files.length > FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT) {
      throw new ValidationError(
        `Máximo ${FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT} ficheiros permitidos por obxeto`
      );
    }

    for (const file of data.files) {
      if (!FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
        throw new ValidationError(
          'Tipo de ficheiro non permitido. Só imaxes (JPG, PNG, WebP, GIF)'
        );
      }
      if (file.size > FILE_CONSTRAINTS.MAX_SIZE) {
        throw new ValidationError(`O ficheiro ${file.originalname} é demasiado grande (máx. 10MB)`);
      }
      const detectedMimeType = detectImageMimeType(file.buffer);
      if (!detectedMimeType || detectedMimeType !== file.mimetype) {
        throw new ValidationError(
          `O ficheiro ${file.originalname} non coincide co seu tipo de contido`
        );
      }
    }

    const savedFiles = await Promise.all(
      data.files.map(async file => {
        const mimeType = detectImageMimeType(file.buffer);
        if (!mimeType) {
          throw new ValidationError('Contido de imaxe non válido');
        }
        const filename = `${uuidv4()}${extensionForMimeType(mimeType)}`;
        const relativePath = await fileService.saveFile(file.buffer, filename, mimeType);
        return {
          filename,
          originalName: file.originalname,
          mimeType,
          size: file.size,
          path: relativePath,
        };
      })
    );

    const object = await objectRepository.create({
      type: data.type,
      title: data.title,
      description: data.description,
      userId: data.userId,
      location: data.location,
      files: savedFiles,
    });

    await objectRepository.incrementKarma(data.userId, KARMA_RULES.OBJECT_CREATED);

    return this.mapToFeedItem(object);
  }

  async update(id: number, userId: number, data: UpdateObjectData): Promise<ObjectFeedItem> {
    const object = await objectRepository.findById(id);

    if (!object) {
      throw new NotFoundError('Obxeto non atopado');
    }

    if (object.userId !== userId) {
      throw new AuthorizationError('Non podes modificar un obxeto que non teu');
    }

    const updatedObject = await objectRepository.update(id, userId, data);

    if (!updatedObject) {
      throw new NotFoundError('Obxeto non atopado');
    }

    return this.mapToFeedItem(updatedObject);
  }

  async delete(id: number, userId: number): Promise<void> {
    const object = await objectRepository.findById(id);

    if (!object) {
      throw new NotFoundError('Obxeto non atopado');
    }

    if (object.userId !== userId) {
      throw new AuthorizationError('Non podes eliminar un obxeto que non teu');
    }

    const files = await File.findAll({ where: { objectId: id } });
    for (const file of files) {
      await fileService.deleteFile(file.path);
    }

    const deleted = await objectRepository.delete(id, userId);

    if (!deleted) {
      throw new NotFoundError('Obxeto non atopado');
    }
  }

  private mapToFeedItem(object: any, userId?: number): ObjectFeedItem {
    const authorProfile = object.author?.profile;
    const profileImage = authorProfile?.profileImage;

    return {
      id: object.id,
      type: object.type,
      title: object.title,
      description: object.description,
      createdAt: object.createdAt,
      author: {
        id: object.author.id,
        userName: object.author.userName,
        profileImage: profileImage
          ? {
              id: profileImage.id,
              filename: profileImage.filename,
              path: profileImage.path,
              mimeType: profileImage.mimeType,
              originalName: profileImage.originalName,
            }
          : null,
      },
      location: object.location
        ? {
            id: object.location.id,
            description: object.location.description,
            latitude: Number(object.location.latitude),
            longitude: Number(object.location.longitude),
          }
        : null,
      files:
        object.files?.map((f: any) => ({
          id: f.id,
          filename: f.filename,
          path: f.path,
          mimeType: f.mimeType,
          originalName: f.originalName,
        })) || [],
      isSaved: object.isSaved || false,
    };
  }
}

export const objectService = new ObjectService();
