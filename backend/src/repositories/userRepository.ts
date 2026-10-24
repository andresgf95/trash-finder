import type { IncludeOptions } from 'sequelize';
import { Op, WhereOptions, literal } from 'sequelize';
import { User, UserProfile, File, RefreshToken, SavedList, SavedListObject } from '@models';
import { BaseRepositoryImpl } from './baseRepository';
import { getSequelize } from '@config/database';

const sequelize = getSequelize();

const userInclude: IncludeOptions[] = [
  {
    association: 'profile',
    required: false,
    include: [
      {
        association: 'profileImage',
        attributes: ['id', 'filename', 'path', 'mimeType', 'originalName'],
        required: false,
      },
    ],
  },
];

export class UserRepository extends BaseRepositoryImpl<User> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.model.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findByUserName(userName: string): Promise<User | null> {
    return this.model.findOne({
      where: { userName },
    });
  }

  async findByIdWithProfile(id: number): Promise<User | null> {
    return this.model.findByPk(id, { include: userInclude });
  }

  async findByEmailWithProfile(email: string): Promise<User | null> {
    return this.model.findOne({
      where: { email: email.toLowerCase() },
      include: userInclude,
    });
  }

  async findByUserNameWithProfile(userName: string): Promise<User | null> {
    return this.model.findOne({
      where: { userName },
      include: userInclude,
    });
  }

  async createUser(data: { userName: string; email: string; passwordHash: string }): Promise<User> {
    return sequelize.transaction(async transaction => {
      const user = await User.create(
        {
          userName: data.userName,
          email: data.email.toLowerCase(),
          passwordHash: data.passwordHash,
        },
        { transaction }
      );

      await UserProfile.create(
        {
          userId: user.id,
          theme: 'light',
          customization: {},
          notificationPreferences: {},
        },
        { transaction }
      );

      await SavedList.create(
        {
          userId: user.id,
        },
        { transaction }
      );

      const createdUser = await User.findByPk(user.id, {
        include: userInclude,
        transaction,
      });

      return createdUser!;
    });
  }

  async updateUser(
    id: number,
    data: {
      userName?: string;
      email?: string;
      passwordHash?: string;
      notificationPreferences?: Record<string, boolean>;
    }
  ): Promise<User | null> {
    const user = await this.model.findByPk(id);
    if (!user) return null;

    if (data.userName !== undefined) user.userName = data.userName;
    if (data.email !== undefined) user.email = data.email.toLowerCase();
    if (data.passwordHash !== undefined) user.passwordHash = data.passwordHash;

    await user.save();
    return this.findByIdWithProfile(id);
  }

  async updateProfile(
    userId: number,
    data: {
      theme?: 'light' | 'dark';
      customization?: Record<string, unknown>;
      profileImageId?: number | null;
      notificationPreferences?: Record<string, boolean>;
    }
  ): Promise<UserProfile | null> {
    const profile = await UserProfile.findOne({ where: { userId } });
    if (!profile) {
      return UserProfile.create({
        userId,
        theme: data.theme ?? 'light',
        customization: data.customization ?? {},
        profileImageId: data.profileImageId ?? null,
        notificationPreferences: data.notificationPreferences ?? {},
      });
    }

    if (data.theme !== undefined) profile.theme = data.theme;
    if (data.customization !== undefined) profile.customization = data.customization;
    if (data.profileImageId !== undefined) profile.profileImageId = data.profileImageId;
    if (data.notificationPreferences !== undefined) {
      profile.notificationPreferences = data.notificationPreferences;
    }

    await profile.save();
    return profile;
  }

  async incrementKarma(userId: number, amount: number): Promise<void> {
    await User.increment('karma', { by: amount, where: { id: userId } });
  }

  async incrementTokenVersion(userId: number): Promise<void> {
    await User.increment('tokenVersion', { by: 1, where: { id: userId } });
  }

  async getTokenVersion(userId: number): Promise<number> {
    const user = await this.model.findByPk(userId, { attributes: ['tokenVersion'] });
    return user?.tokenVersion ?? 0;
  }

  async findByRefreshToken(tokenHash: string): Promise<RefreshToken | null> {
    return RefreshToken.findOne({
      where: {
        tokenHash,
        revokedAt: null,
        expiresAt: { [Op.gt]: new Date() },
      },
      include: [{ association: 'user', include: userInclude }],
    });
  }

  async createRefreshToken(data: {
    userId: number;
    tokenHash: string;
    userAgent: string | null;
    ipAddress: string | null;
    expiresAt: Date;
  }): Promise<RefreshToken> {
    return RefreshToken.create(data);
  }

  async revokeRefreshToken(tokenHash: string): Promise<boolean> {
    const result = await RefreshToken.update({ revokedAt: new Date() }, { where: { tokenHash } });
    return result[0] > 0;
  }

  async revokeAllUserTokens(userId: number): Promise<number> {
    const result = await RefreshToken.update(
      { revokedAt: new Date() },
      { where: { userId, revokedAt: null } }
    );
    return result[0];
  }

  async deleteExpiredTokens(): Promise<number> {
    const result = await RefreshToken.destroy({
      where: {
        [Op.or]: [{ expiresAt: { [Op.lt]: new Date() } }, { revokedAt: { [Op.ne]: null } }],
      },
    });
    return result;
  }

  async getUserStats(userId: number): Promise<{
    objectsCount: number;
    savedCount: number;
    karma: number;
  }> {
    const [user, objectsCount, savedCount] = await Promise.all([
      this.model.findByPk(userId, { attributes: ['karma'] }),
      this.model.count({ where: { userId } as any }),
      SavedListObject.count({
        include: [
          {
            association: 'savedList',
            required: true,
            where: { userId },
          },
        ],
      }),
    ]);

    return {
      objectsCount,
      savedCount,
      karma: user?.karma ?? 0,
    };
  }
}

export const userRepository = new UserRepository();
