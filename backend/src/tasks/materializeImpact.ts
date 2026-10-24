import { closeDatabase, connectDatabase } from '@config/database';
import { impactService } from '@services/impactService';

async function main(): Promise<void> {
  await connectDatabase();
  try {
    const count = await impactService.materialize('month');
    console.log(`Materialized ${count} impact aggregates`);
  } finally {
    await closeDatabase();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
