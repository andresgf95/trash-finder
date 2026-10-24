import { User, UserProfile, File } from '@models';
import { userRepository } from '@repositories/userRepository';
import { fileRepository } from '@repositories/fileRepository';
import { hashPassword, comparePassword, validatePasswordStrength } from '@utils/password';
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  AuthorizationError,
} from '@middlewares/errorHandler';

export interface UserProfileData {
  id: number;
  userName: string;
  email: string;
  karma: number;
  createdAt: Date;
  profile: {
    theme: 'light' | 'dark';
    customization: Record<string, unknown>;
    notificationPreferences: Record<string, boolean>;
    profileImage: {
      id: number;
      filename: string;
      path: string;
      mimeType: string;
      originalName: string;
    } | null;
  };
}

export class UserService {
  async getProfile(userId: number): Promise<UserProfileData> {
    const user = await userRepository.findByIdWithProfile(userId);

    if (!user) {
      throw new NotFoundError('Usuario non atopado');
    }

    return {
      id: user.id,
      userName: user.userName,
      email: user.email,
      karma: user.karma,
      createdAt: user.createdAt,
      profile: {
        theme: user.profile?.theme || 'light',
        customization: user.profile?.customization || {},
        notificationPreferences: user.profile?.notificationPreferences || {},
        profileImage: user.profile?.profileImage || null,
      },
    };
  }

  async updateProfile(
    userId: number,
    data: {
      theme?: 'light' | 'dark';
      customization?: Record<string, unknown>;
      profileImageId?: number | null;
      notificationPreferences?: Record<string, boolean>;
    }
  ): Promise<UserProfileData> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('Usuario non atopado');
    }

    if (data.profileImageId !== undefined && data.profileImageId !== null) {
      const file = await fileRepository.findById(data.profileImageId);
      if (!file) {
        throw new ValidationError('Imaxe de perfil non atopada');
      }
    }

    await userRepository.updateProfile(userId, data);

    return this.getProfile(userId);
  }

  async updateUser(
    userId: number,
    data: {
      userName?: string;
      email?: string;
      currentPassword?: string;
      newPassword?: string;
      notificationPreferences?: Record<string, boolean>;
    }
  ): Promise<UserProfileData> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('Usuario non atopado');
    }

    if (data.userName !== undefined && data.userName !== user.userName) {
      const existing = await userRepository.findByUserName(data.userName);
      if (existing) {
        throw new ConflictError('O nome de usuario xa está en uso');
      }
    }

    if (data.email !== undefined && data.email !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing) {
        throw new ConflictError('O email xa está rexistrado');
      }
    }

    if (data.newPassword) {
      if (!data.currentPassword) {
        throw new ValidationError('A contrasinal actual é obrigatoria para cambiar a nova');
      }
      const isValid = await comparePassword(data.currentPassword, user.passwordHash);
      if (!isValid) {
        throw new AuthorizationError('A contrasinal actual é incorrecta');
      }
      const validation = validatePasswordStrength(data.newPassword);
      if (!validation.valid) {
        throw new ValidationError(validation.errors.join(', '));
      }
      data.newPassword = await hashPassword(data.newPassword);
    }

    await userRepository.updateUser(userId, data);
    if (data.notificationPreferences !== undefined) {
      await userRepository.updateProfile(userId, {
        notificationPreferences: data.notificationPreferences,
      });
    }

    return this.getProfile(userId);
  }

  async deleteUser(userId: number): Promise<void> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('Usuario non atopado');
    }
    await user.destroy();
  }
}

export const userService = new UserService();
