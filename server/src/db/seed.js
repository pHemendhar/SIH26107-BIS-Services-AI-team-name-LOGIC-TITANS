import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { getDb, saveDb, exec, run, get } from '../config/db.js';
import { hashPassword } from '../utils/hash.js';
import { standardsSeed, certificationsSeed, usersSeed } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function seedDatabase() {
  console.log('🌱 Initializing SQLite database schema...');
  await getDb();

  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await exec(schemaSql);

  console.log('🔄 Checking existing records...');
  const existingStandards = await get('SELECT COUNT(*) AS count FROM standards');
  
  if (existingStandards && existingStandards.count > 0) {
    console.log(`ℹ️ Standards table already contains ${existingStandards.count} records. Clearing and reseeding...`);
    await exec('DELETE FROM saved_standards; DELETE FROM standards; DELETE FROM certifications; DELETE FROM users; DELETE FROM chat_history; DELETE FROM certification_applications;');
  }

  // 1. Seed Users
  console.log('👤 Seeding default users (Admin, Manufacturer, Citizen)...');
  for (const u of usersSeed) {
    const hashed = await hashPassword(u.password);
    await run(
      `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
      [u.name, u.email.toLowerCase(), hashed, u.role]
    );
  }

  // 2. Seed Standards
  console.log(`📚 Seeding ${standardsSeed.length} Indian Standards records...`);
  for (const s of standardsSeed) {
    await run(
      `INSERT INTO standards (is_number, title, category, description, scope, year_of_issue)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [s.is_number, s.title, s.category, s.description, s.scope, s.year_of_issue]
    );
  }

  // 3. Seed Certifications
  console.log(`📜 Seeding ${certificationsSeed.length} ISI/CRS certification records...`);
  for (const c of certificationsSeed) {
    await run(
      `INSERT INTO certifications (license_number, company_name, product, standard_is_number, status, valid_from, valid_until)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [c.license_number, c.company_name, c.product, c.standard_is_number, c.status, c.valid_from, c.valid_until]
    );
  }

  saveDb();
  console.log('✅ Database successfully initialized and seeded!');
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Seeding failed:', err);
      process.exit(1);
    });
}
