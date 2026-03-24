import { connectDB, disconnectDB } from "../config/database.js";
import { seedSuperAdmin } from "../utils/seeder.util.js";
import { logger } from "../config/logger.js";

/**
 * Standalone seeding script.
 * Can be run manually via: npm run seed
 */
async function runSeed() {
  try {
    logger.info("[Seed Script] Starting seeding process...");
    
    // 1. Connect to database
    await connectDB();
    
    // 2. Run seeders
    await seedSuperAdmin();
    
    logger.info("[Seed Script] Seeding completed successfully");
  } catch (error) {
    logger.error({ error }, "[Seed Script] Seeding failed");
    process.exit(1);
  } finally {
    // 3. Always disconnect
    await disconnectDB();
    process.exit(0);
  }
}

runSeed();
