const mysql = require('mysql2/promise');

let pool;

/**
 * Initialize MySQL connection pool and create the Users table if it doesn't exist.
 */
const connectMySQL = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // Test the connection
    const connection = await pool.getConnection();
    console.log('MySQL Connected');
    connection.release();

    // Create Users table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('MySQL Users table ready');
  } catch (error) {
    console.error(`MySQL Connection Error: ${error.message}`);
    // process.exit(1);
  }
};

/**
 * Get the MySQL connection pool.
 * @returns {mysql.Pool} The MySQL connection pool
 */
const getPool = () => {
  if (!pool) {
    throw new Error('MySQL pool not initialized. Call connectMySQL() first.');
  }
  return pool;
};

module.exports = { connectMySQL, getPool };
