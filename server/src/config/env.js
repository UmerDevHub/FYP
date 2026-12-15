const requiredVars = ['PORT', 'WEB_ORIGIN', 'DATABASE_URL', 'JWT_ACCESS_SECRET'];

// The test database is only needed on a developer's laptop
if (process.env.NODE_ENV !== 'production') {
  requiredVars.push('TEST_DATABASE_URL');
}

const missingVars = [];
for (const name of requiredVars) {
  if (!process.env[name]) {
    missingVars.push(name);
  }
}

if (missingVars.length > 0) {
  console.error(
    `Missing environment value: ${missingVars.join(', ')}. Add it to server/.env (see server/.env.example).`,
  );
  process.exit(1);
}

// Email is optional in development; if SMTP_HOST is not set, emails are printed to console
let smtp = null;
if (process.env.SMTP_HOST) {
  if (!process.env.MAIL_FROM) {
    console.error(
      'Missing environment value: MAIL_FROM. Add it to server/.env when SMTP_HOST is set.',
    );
    process.exit(1);
  }

  let smtpPort = 587;
  if (process.env.SMTP_PORT) {
    smtpPort = Number(process.env.SMTP_PORT);
  }

  smtp = {
    host: process.env.SMTP_HOST,
    port: smtpPort,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM,
  };
}

let nodeEnv = 'development';
if (process.env.NODE_ENV) {
  nodeEnv = process.env.NODE_ENV;
}

export const env = {
  port: Number(process.env.PORT),
  nodeEnv: nodeEnv,
  webOrigin: process.env.WEB_ORIGIN,
  databaseUrl: process.env.DATABASE_URL,
  testDatabaseUrl: process.env.TEST_DATABASE_URL,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  smtp: smtp,
};
