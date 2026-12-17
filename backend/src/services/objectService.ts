import type { ObjectType } from '@models';
import { Company, File, Object, User } from '@models';
import { objectRepository } from '@repositories/objectRepository';
import { fileService } from '@services/fileService';
import {
  NotFoundError,
  AuthorizationError,
  ValidationError,
  ConflictError,
} from '@middlewares/errorHandler';
import { KARMA_RULES, FILE_CONSTRAINTS } from '@utils/constants';
import { detectImageMimeType, extensionForMimeType } from '@utils/fileValidation';
import { v4 as uuidv4 } from 'uuid';

export interface CreateObjectData {
  type: ObjectType;
  title: string;
  description: string;
  userId: number;
  companyId?: number;
  category?: 'stock' | 'furniture' | 'materials' | 'packaging' | 'other';
  expiryDate?: Date | null;
  location: {
    description: string;
    latitude?: number | null;
    longitude?: number | null;
  };
  files: Express.Multer.File[];
}

export interface UpdateObjectData {
  title?: string;
  description?: string;
  location?: {
    description: string;
    latitude?: number | null;
    longitude?: number | null;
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
  type?: ObjectType;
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
    latitude: number | null;
    longitude: number | null;
  } | null;
  files: Array<{
    id: number;
    filename: string;
    path: string;
    mimeType: string;
    originalName: string;
  }>;
  isSaved?: boolean;
  company?: {
    id: number;
    name: string;
    slug: string;
    verified: boolean;
    logoUrl: string | null;
  } | null;
  companyId?: number | null;
  category?: string | null;
  expiryDate?: Date | null;
  moderationStatus: 'pending' | 'approved' | 'rejected';
  moderationReviewNote: string | null;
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

  async listBusinessExcessModerationQueue(cursor?: string, limit = 20) {
    const result = await objectRepository.listBusinessExcessQueue(cursor, limit);
    return {
      ...result,
      data: result.data.map(object => this.mapToFeedItem(object)),
    };
  }

  async reviewBusinessExcess(
    reviewerId: number,
    objectId: number,
    decision: 'approved' | 'rejected',
    reason?: string
  ) {
    const reviewer = await User.findByPk(reviewerId, { attributes: ['role'] });
    if (!reviewer || !['moderator', 'admin'].includes(reviewer.role)) {
      throw new AuthorizationError('Só un moderador pode revisar excedentes');
    }
    const object = await Object.findByPk(objectId);
    if (!object || object.type !== 'business_excess') {
      throw new NotFoundError('Excedente non atopado');
    }
    if (object.moderationStatus !== 'pending') {
      throw new ConflictError('Só se poden revisar excedentes pendentes');
    }
    if (decision === 'rejected' && !reason?.trim()) {
      throw new ValidationError('O rexeitamento require un motivo');
    }
    object.moderationStatus = decision;
    object.moderatedByUserId = reviewerId;
    object.moderatedAt = new Date();
    object.moderationReviewNote = decision === 'rejected' ? reason!.trim() : null;
    await object.save();
    return object;
  }

  async create(data: CreateObjectData): Promise<ObjectFeedItem> {
    if (data.type === 'business_excess') {
      if (!data.companyId || !data.category) {
        throw new ValidationError('Os excedentes empresariais requiren empresa e categoría');
      }
      const company = await Company.findOne({
        where: { id: data.companyId, userId: data.userId },
      });
      if (!company) {
        throw new AuthorizationError('Só podes publicar excedentes dunha empresa que xestionas');
      }
      if (company.verificationStatus !== 'approved') {
        throw new ConflictError('A empresa debe estar verificada antes de publicar excedentes');
      }
    } else if (data.companyId || data.category || data.expiryDate) {
      throw new ValidationError('Os datos da empresa só se permiten en excedentes empresariais');
    }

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

    const savedFiles: Array<{
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      path: string;
    }> = [];
    try {
      for (const file of data.files) {
        const mimeType = detectImageMimeType(file.buffer);
        if (!mimeType) {
          throw new ValidationError('Contido de imaxe non válido');
        }
        const filename = `${uuidv4()}${extensionForMimeType(mimeType)}`;
        const relativePath = `/uploads/${filename}`;
        savedFiles.push({
          filename,
          originalName: file.originalname,
          mimeType,
          size: file.size,
          path: relativePath,
        });
        await fileService.saveFile(file.buffer, filename, mimeType);
      }
    } catch (error) {
      await this.cleanupFiles(
        savedFiles.map(file => file.path),
        error
      );
      throw error;
    }

    let object: Awaited<ReturnType<typeof objectRepository.create>>;
    try {
      object = await objectRepository.create({
        type: data.type,
        moderationStatus: data.type === 'business_excess' ? 'pending' : 'approved',
        title: data.title,
        description: data.description,
        userId: data.userId,
        companyId: data.companyId ?? null,
        category: data.category ?? null,
        expiryDate: data.expiryDate ?? null,
        location: this.normalizeLocation(data.location),
        files: savedFiles,
      });
    } catch (error) {
      await this.cleanupFiles(
        savedFiles.map(file => file.path),
        error
      );
      throw error;
    }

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

    const updatedObject = await objectRepository.update(id, userId, {
      ...data,
      location: data.location ? this.normalizeLocation(data.location) : undefined,
    });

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

  private async cleanupFiles(paths: string[], cause: unknown): Promise<never> {
    const cleanupResults = await Promise.allSettled(
      paths.map(filePath => fileService.deleteFile(filePath))
    );
    const failures = cleanupResults.flatMap(result =>
      result.status === 'rejected' ? [result.reason] : []
    );
    if (failures.length > 0) {
      throw new AggregateError(
        [cause, ...failures],
        'Object creation failed and uploaded files could not all be removed'
      );
    }
    throw cause;
  }

  private normalizeLocation(location: {
    description: string;
    latitude?: number | null;
    longitude?: number | null;
  }): { description: string; latitude: number | null; longitude: number | null } {
    return {
      description: location.description,
      latitude: location.latitude == null ? null : Number(location.latitude.toFixed(3)),
      longitude: location.longitude == null ? null : Number(location.longitude.toFixed(3)),
    };
  }

  private mapToFeedItem(object: any, _userId?: number): ObjectFeedItem {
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
            latitude:
              object.location.latitude == null
                ? null
                : Number(Number(object.location.latitude).toFixed(3)),
            longitude:
              object.location.longitude == null
                ? null
                : Number(Number(object.location.longitude).toFixed(3)),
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
      companyId: object.companyId,
      category: object.category,
      expiryDate: object.expiryDate,
      moderationStatus: object.moderationStatus,
      moderationReviewNote: object.moderationReviewNote,
      company: object.company
        ? {
            id: object.company.id,
            name: object.company.name,
            slug: object.company.slug,
            verified: object.company.verified,
            logoUrl: object.company.logoUrl,
          }
        : null,
    };
  }
}

export const objectService = new ObjectService();
