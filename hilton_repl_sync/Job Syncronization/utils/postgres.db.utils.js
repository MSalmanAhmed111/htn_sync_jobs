const knex = require("knex");
const postgresConfig = require("../config/postgres.config");

const postgres_db = knex(postgresConfig.development);

postgres_db
  .raw("SELECT 1")
  .then(() => {
    console.log("Successfully connected to PostgreSQL database");
  })
  .catch((error) => {
    console.error("Error connecting to PostgreSQL database:", error);
  });

module.exports = postgres_db;
