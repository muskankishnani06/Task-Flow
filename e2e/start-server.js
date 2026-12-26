/**
 * Boots an isolated TaskFlow API for the Playwright suite.
 *
 * It uses its own database (taskflow_e2e by default), its own port (5060),
 * a throwaway JWT secret, and reseeds the demo account before the API starts.
 * Your normal development database and server/.env settings are left alone.
 */
process.env.NODE_ENV = 'test';
process.env.PORT = process.env.E2E_API_PORT || '5060';
process.env.MONGO_URI =
  process.env.E2E_MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_e2e';
process.env.JWT_SECRET =
  process.env.E2E_JWT_SECRET ||
  'taskflow-e2e-only-jwt-secret-do-not-use-in-production-2026';
process.env.CLIENT_URL = process.env.E2E_CLIENT_URL || 'http://localhost:5174';

// Optional overrides so tests can use non-default demo credentials if needed.
process.env.SEED_NAME = process.env.SEED_NAME || 'Demo User';
process.env.SEED_EMAIL = process.env.SEED_EMAIL || 'demo@taskflow.local';
process.env.SEED_PASSWORD = process.env.SEED_PASSWORD || 'DemoPass123';

const { seedDemoData } = await import('../server/scripts/seed.js');

await seedDemoData({ quiet: true });

// Importing server.js connects to MongoDB and starts listening.
await import('../server/server.js');
