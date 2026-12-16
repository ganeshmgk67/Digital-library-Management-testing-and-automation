// Central configuration for the Digital Library backend.
// Edit the values below (or set the matching environment variables).

module.exports = {
  // Web server
  port: process.env.PORT || 3000,

  // MySQL connection  --> change the password to your own MySQL root password
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'digital_library',
    ssl: process.env.DB_SSL === 'true'
  },

  // Fixed demo admin account (kept here, NOT in the frontend code).
  // The server makes sure this admin exists in the `admins` table on startup.
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@library.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123'
  },

  // Used to sign login tokens (demo value - fine for a college project)
  tokenSecret: process.env.TOKEN_SECRET || 'digital-library-demo-secret',
  tokenLifetimeHours: 8,

  // Number of days a book can be kept before it becomes overdue
  loanDays: 14
};
