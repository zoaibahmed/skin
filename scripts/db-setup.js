const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl) {
  console.error('\x1b[31m%s\x1b[0m', 'Error: DATABASE_URL is not defined in .env.local.');
  console.log('Please add your Supabase database connection string to .env.local:');
  console.log('DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require');
  console.log('\nOnce added, run this script again with: npm run db:setup');
  process.exit(1);
}

const postgres = require('postgres');

async function setup() {
  console.log('Connecting to Supabase Database...');
  const sql = postgres(dbUrl, { ssl: 'require' });

  try {
    // 1. Run migrations
    const migrationPath = path.resolve(__dirname, '../supabase/migrations/20260531000000_init.sql');
    console.log('Reading migration file:', migrationPath);
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');

    console.log('Applying migrations (creating tables, triggers, RLS, storage buckets)...');
    await sql.unsafe(migrationSql);
    console.log('\x1b[32m%s\x1b[0m', 'Migrations applied successfully!');

    // 2. Run seed
    const seedPath = path.resolve(__dirname, '../supabase/seed.sql');
    console.log('Reading seed file:', seedPath);
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('Inserting seed data (services, products, reviews, settings)...');
    await sql.unsafe(seedSql);
    console.log('\x1b[32m%s\x1b[0m', 'Seed data inserted successfully!');

    console.log('\n\x1b[32m%s\x1b[0m', '★ Supabase setup completed successfully! ★');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'Setup failed with error:');
    console.error(error);
  } finally {
    await sql.end();
  }
}

setup();
