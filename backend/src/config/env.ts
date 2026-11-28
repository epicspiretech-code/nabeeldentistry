import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load .env from the current working directory or the directory of the entry script
// In Electron production, cwd is set to the 'server' directory containing .env
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  // Fallback to searching in parent directories (useful for some dev setups)
  dotenv.config();
}

export const env = {
  PORT: parseInt(process.env.PORT || '4080', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital', // Updated default to match dev
  // Built-in signing key (not loaded from .env)
  JWT_SECRET: 'fallback-secret-for-dev-hms-2024',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  BACKUP_DIR: process.env.BACKUP_DIR || './backups',
  BACKUP_RETENTION_COUNT: process.env.BACKUP_RETENTION_COUNT ? parseInt(process.env.BACKUP_RETENTION_COUNT, 10) : 30,
};
