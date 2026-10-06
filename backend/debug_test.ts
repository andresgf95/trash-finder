require('dotenv').config({ path: require('path').resolve(__dirname, 'tests/.env.test') });

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-for-testing-only-32chars';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing-only-32chars';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';

import { User, UserProfile, sequelize, connectDatabase, syncDatabase } from './src/models';

async function test() {
  await connectDatabase();
  await syncDatabase(true);
  
  const user = await User.create({
    userName: 'testuser',
    email: 'test@example.com',
    passwordHash: 'hash',
    karma: 10,
    tokenVersion: 0
  });
  
  const profile = await UserProfile.create({
    userId: user.id,
    theme: 'light',
    customization: { notifications: true }
  });
  
  const userWithProfile = await User.findByPk(user.id, {
    include: ['profile']
  });
  
  console.log('User with profile:', JSON.stringify(userWithProfile?.toJSON(), null, 2));
  
  await sequelize.close();
}

test().catch(console.error);