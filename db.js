const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'taskdb',
  password: '1190',
  port: 5432,
});

module.exports = pool;