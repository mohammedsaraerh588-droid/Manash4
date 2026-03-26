const required = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
];

const optional = [
  'NEXTAUTH_URL',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASSWORD',
  'SMTP_FROM',
  'PAYMOB_API_KEY',
  'PAYMOB_INTEGRATION_ID',
  'PAYMOB_IFRAME_ID',
  'PAYMOB_MERCHANT_ID',
  'PAYMOB_TEST_MODE',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'ALERT_EMAIL',
  'NODE_ENV',
];

function validateEnv() {
  console.log('='.repeat(50));
  console.log('Environment Validation');
  console.log('='.repeat(50));
  
  const missing = [];
  const present = [];
  
  for (const key of required) {
    if (process.env[key]) {
      present.push(key);
      console.log(`✓ ${key}`);
    } else {
      missing.push(key);
      console.log(`✗ ${key} - MISSING`);
    }
  }
  
  console.log('\nOptional Variables:');
  for (const key of optional) {
    if (process.env[key]) {
      console.log(`✓ ${key} = ${process.env[key].substring(0, 4)}...`);
    } else {
      console.log(`○ ${key} - Not set`);
    }
  }
  
  console.log('\n' + '='.repeat(50));
  if (missing.length > 0) {
    console.log(`STATUS: FAILED - ${missing.length} required variables missing`);
    console.log('Missing:', missing.join(', '));
    return false;
  } else {
    console.log('STATUS: PASSED - All required variables set');
    return true;
  }
}

function checkDatabase() {
  console.log('\n' + '='.repeat(50));
  console.log('Database Connection Check');
  console.log('='.repeat(50));
  
  const dbUrl = process.env.DATABASE_URL;
  
  if (!dbUrl) {
    console.log('✗ DATABASE_URL not set');
    return false;
  }
  
  if (dbUrl.startsWith('postgresql://')) {
    console.log('✓ PostgreSQL database configured');
    return true;
  } else if (dbUrl.startsWith('file:')) {
    console.log('⚠ SQLite database (development only)');
    console.log('⚠ For production, use PostgreSQL');
    return true;
  } else {
    console.log('✗ Unknown database type');
    return false;
  }
}

function checkAuth() {
  console.log('\n' + '='.repeat(50));
  console.log('Authentication Check');
  console.log('='.repeat(50));
  
  const secret = process.env.NEXTAUTH_SECRET;
  
  if (!secret) {
    console.log('✗ NEXTAUTH_SECRET not set');
    return false;
  }
  
  if (secret.length < 32) {
    console.log('✗ NEXTAUTH_SECRET must be at least 32 characters');
    return false;
  }
  
  console.log('✓ NEXTAUTH_SECRET is set');
  console.log('✓ Secret length:', secret.length, 'characters');
  
  return true;
}

if (require.main === module) {
  const envOk = validateEnv();
  const dbOk = checkDatabase();
  const authOk = checkAuth();
  
  console.log('\n' + '='.repeat(50));
  console.log('VALIDATION SUMMARY');
  console.log('='.repeat(50));
  console.log('Environment:', envOk ? '✓ PASS' : '✗ FAIL');
  console.log('Database:', dbOk ? '✓ PASS' : '✗ FAIL');
  console.log('Auth:', authOk ? '✓ PASS' : '✗ FAIL');
  
  if (envOk && dbOk && authOk) {
    console.log('\n✓ ALL CHECKS PASSED - Ready for deployment');
    process.exit(0);
  } else {
    console.log('\n✗ SOME CHECKS FAILED - Fix issues before deployment');
    process.exit(1);
  }
}

module.exports = { validateEnv, checkDatabase, checkAuth };
