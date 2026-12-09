// Configuração usada pelo sequelize-cli (migrations e seeders).
const base = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'nyxbook',
  password: process.env.DB_PASSWORD || 'nyxbook',
  database: process.env.DB_NAME || 'nyxbook',
  dialect: 'postgres',
  logging: false,
  migrationStorageTableName: 'sequelize_meta',
  // Registra os seeders executados para que não rodem duas vezes.
  seederStorage: 'sequelize',
  seederStorageTableName: 'sequelize_data',
};

module.exports = {
  development: base,
  test: base,
  production: base,
};
