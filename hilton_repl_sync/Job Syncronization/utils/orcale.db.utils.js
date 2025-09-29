var sworm = require('sworm');
const dbConfig = require('../config/oracle.config.js');
const db = sworm.db(dbConfig);

module.exports = db