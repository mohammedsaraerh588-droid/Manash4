const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const BACKUP_DIR = path.join(__dirname, '../backups');
const MAX_BACKUPS = 7;
const BACKUP_DATE = new Date().toISOString().split('T')[0];

async function createBackup() {
  console.log(`[${new Date().toISOString()}] Starting database backup...`);
  
  try {
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }

    const dbPath = path.join(__dirname, '../prisma/dev.db');
    const backupPath = path.join(BACKUP_DIR, `backup-${BACKUP_DATE}.db`);

    fs.copyFileSync(dbPath, backupPath);

    const stats = fs.statSync(backupPath);
    const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

    const metadata = {
      backupDate: BACKUP_DATE,
      timestamp: new Date().toISOString(),
      size: `${sizeMB} MB`,
      version: process.env.npm_package_version || '1.0.0',
    };

    const metaPath = path.join(BACKUP_DIR, `backup-${BACKUP_DATE}.json`);
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2));

    await cleanupOldBackups();

    console.log(`[${new Date().toISOString()}] Backup created successfully: ${backupPath}`);
    return { success: true, path: backupPath, size: sizeMB };
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Backup failed:`, error.message);
    return { success: false, error: error.message };
  }
}

async function cleanupOldBackups() {
  const files = fs.readdirSync(BACKUP_DIR)
    .filter(f => f.startsWith('backup-') && f.endsWith('.db'))
    .sort()
    .reverse();

  if (files.length > MAX_BACKUPS) {
    const toDelete = files.slice(MAX_BACKUPS);
    for (const file of toDelete) {
      const filePath = path.join(BACKUP_DIR, file);
      fs.unlinkSync(filePath);
      console.log(`Deleted old backup: ${file}`);
      
      const metaFile = file.replace('.db', '.json');
      const metaPath = path.join(BACKUP_DIR, metaFile);
      if (fs.existsSync(metaPath)) {
        fs.unlinkSync(metaPath);
      }
    }
  }
}

async function verifyBackup(backupPath) {
  try {
    const testPrisma = new PrismaClient({
      datasources: {
        db: {
          url: `file:${backupPath}`,
        },
      },
    });

    await testPrisma.$queryRaw`SELECT 1`;
    await testPrisma.$disconnect();

    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

async function restoreBackup(backupDate) {
  const backupPath = path.join(BACKUP_DIR, `backup-${backupDate}.db`);
  
  if (!fs.existsSync(backupPath)) {
    console.error(`Backup not found: ${backupDate}`);
    return { success: false, error: 'Backup file not found' };
  }

  const verify = await verifyBackup(backupPath);
  if (!verify.valid) {
    console.error(`Backup verification failed: ${verify.error}`);
    return { success: false, error: verify.error };
  }

  const dbPath = path.join(__dirname, '../prisma/dev.db');
  fs.copyFileSync(backupPath, dbPath);

  console.log(`Backup restored successfully: ${backupDate}`);
  return { success: true };
}

async function listBackups() {
  const files = fs.readdirSync(BACKUP_DIR)
    .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
    .map(f => {
      const metaPath = path.join(BACKUP_DIR, f);
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      return meta;
    })
    .sort((a, b) => new Date(b.backupDate) - new Date(a.backupDate));

  return files;
}

const command = process.argv[2];

(async () => {
  switch (command) {
    case 'create':
      await createBackup();
      break;
    case 'list':
      const backups = await listBackups();
      console.log('Available backups:', JSON.stringify(backups, null, 2));
      break;
    case 'restore':
      const date = process.argv[3];
      if (!date) {
        console.error('Please specify backup date (YYYY-MM-DD)');
        process.exit(1);
      }
      await restoreBackup(date);
      break;
    default:
      console.log('Usage: node backup.js [create|list|restore] [date]');
      console.log('  create   - Create a new backup');
      console.log('  list     - List all backups');
      console.log('  restore  - Restore from backup (requires date YYYY-MM-DD)');
  }
})();
