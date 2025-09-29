
// Configuring the database
const dbConfig = require('../config/mongo.config');
const mongoose = require('mongoose');

//model
const ApiLog = require("../models/api_log.model.js");


mongoose.Promise = global.Promise;

// Connecting to the database
mongoose.connect(dbConfig.url, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("Successfully connected to the database");    
}).catch(err => {
    console.log('Could not connect to the database. Exiting now...', err);
    process.exit();
});



// Create and Save a new ApiLog
const saveApiLogs = (obj) => {
    // Create a ApiLog
    const apiLog = new ApiLog(obj);
  
    // Save ApiLog in the database
    apiLog
      .save()
      .then((data) => {
        console.log('Api Logs saved successfully.')
      })
      .catch((err) => {
        console.log(err.message || "Some error occurred while creating the ApiLog.")
      }).finally(()=>{
        mongoose.disconnect();
      });
  };

  module.exports = saveApiLogs