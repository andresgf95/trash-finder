import { connectDatabase, closeDatabase, getSequelize } from '@config/database';
import {
  User,
  UserProfile,
  Object,
  Location,
  File,
  SavedList,
  SavedListObject,
  Report,
} from '@models';
import { hashPassword } from '@utils/password';
import { getEnv } from '@config/env';

const env = getEnv();

async function seed(): Promise<void> {
  try {
    console.log('🌱 Starting database seeding...');
    await connectDatabase();

    const sequelize = getSequelize();

    // Clear existing data (in development only)
    if (env.NODE_ENV === 'development') {
      await sequelize.query('DELETE FROM reports');
      await sequelize.query('DELETE FROM saved_list_objects');
      await sequelize.query('DELETE FROM saved_lists');
      await sequelize.query('DELETE FROM files');
      await sequelize.query('DELETE FROM locations');
      await sequelize.query('DELETE FROM objects');
      await sequelize.query('DELETE FROM user_profiles');
      await sequelize.query('DELETE FROM users');
      await sequelize.query('DELETE FROM refresh_tokens');
      console.log('🧹 Cleared existing data');
    }

    // Create test users
    const passwordHash = await hashPassword('Test123!@#');

    const user1 = await User.create({
      userName: 'andres_gonzalez',
      email: 'andres@example.com',
      passwordHash,
      karma: 10,
    });

    const user2 = await User.create({
      userName: 'maria_lopez',
      email: 'maria@example.com',
      passwordHash,
      karma: 25,
    });

    const user3 = await User.create({
      userName: 'carlos_ruiz',
      email: 'carlos@example.com',
      passwordHash,
      karma: 5,
    });

    console.log('👥 Created 3 test users');

    // Create profiles
    await UserProfile.bulkCreate([
      { userId: user1.id, theme: 'dark', customization: { notifications: true, language: 'gl' } },
      { userId: user2.id, theme: 'light', customization: { notifications: true, language: 'gl' } },
      { userId: user3.id, theme: 'dark', customization: { notifications: false, language: 'es' } },
    ]);

    console.log('👤 Created user profiles');

    // Create objects
    const objects = await Object.bulkCreate([
      {
        title: 'Mesa de madeira antiga',
        description: 'Mesa de madeira maciza, algo riscada pero sólida. Perfecta para restaurar.',
        userId: user1.id,
        type: 'street_find',
      },
      {
        title: 'Cadeira de escritorio',
        description:
          'Cadeira ergonómica con rodas. O pistón non funciona ben, pero o resto está ben.',
        userId: user2.id,
        type: 'street_find',
      },
      {
        title: 'Estantería metálica',
        description: 'Estantería de 5 baldas, desmontable. Ideal para garaxe ou trastero.',
        userId: user1.id,
        type: 'street_find',
      },
      {
        title: 'Lámpara de pe vintage',
        description: 'Lámpara de pe anos 70, funcionando. Precisa nova pantalla.',
        userId: user3.id,
        type: 'street_find',
      },
      {
        title: 'Conxunto de cazoletas',
        description: '6 cazoletas de cerámica brancas, sen saltos. Marca Desconocida.',
        userId: user2.id,
        type: 'street_find',
      },
    ]);

    console.log('📦 Created 5 test objects');

    // Create locations
    await Location.bulkCreate([
      {
        objectId: objects[0].id,
        description: 'Rúa do Franco, 15 (esquina co praza de abastos), Santiago de Compostela',
        latitude: 42.8792,
        longitude: -8.5448,
      },
      {
        objectId: objects[1].id,
        description: 'Av. de Madrid, 42 (xunto ao centro de saúde), A Coruña',
        latitude: 43.3623,
        longitude: -8.4115,
      },
      {
        objectId: objects[2].id,
        description: 'Rúa San Pedro, 8 (traseiras do colexio), Vigo',
        latitude: 42.2406,
        longitude: -8.7207,
      },
      {
        objectId: objects[3].id,
        description: 'Praza da Ferrería, 3 (xunto á fonte), Pontevedra',
        latitude: 42.431,
        longitude: -8.6444,
      },
      {
        objectId: objects[4].id,
        description: 'Rúa Real, 25 (perto da igrexa), Lugo',
        latitude: 43.0123,
        longitude: -7.5558,
      },
    ]);

    console.log('📍 Created locations');

    // Create saved lists
    const savedList1 = await SavedList.create({ userId: user1.id });
    const savedList2 = await SavedList.create({ userId: user2.id });
    const savedList3 = await SavedList.create({ userId: user3.id });

    // Add saved items
    await SavedListObject.bulkCreate([
      { savedListId: savedList1.id, objectId: objects[1].id },
      { savedListId: savedList1.id, objectId: objects[3].id },
      { savedListId: savedList2.id, objectId: objects[0].id },
      { savedListId: savedList3.id, objectId: objects[2].id },
      { savedListId: savedList3.id, objectId: objects[4].id },
    ]);

    console.log('❤️ Created saved lists with items');

    console.log('✅ Seeding completed successfully');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

seed();
