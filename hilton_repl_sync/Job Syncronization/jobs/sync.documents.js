const db = require('../utils/orcale.db.utils');
const pOrders = require('./sync.porders.js')
const claimOrders = require('./sync.claimorders.js')
const company = require('./sync.company.js')
const distrbutors = require('./sync.distributor.js')
const insOrders = require('./sync.insorders.js')
const products = require('./sync.product.js')
const rejClaimOrders = require('./sync.rej.claimorders.js')
const rejInsOrders = require('./sync.rej.insorders.js')
const rejPOrders = require('./sync.rej.porders.js')
const rejSpecialOrders = require('./sync.rej.specialorders.js')
const specialOrders = require('./sync.specialorders.js')
const replinishment = require('./sync.replisnishment.js')
const distDoc = require('./sync.dist.doc.js')
const fs = require('fs').promises;
const Login = require('../utils/login.frappe.utils.js')
const logsConfig = require('../config/logs.config')
const distributorUsers = require('./sync.distributor.user.js')
const updateDistributorUsers = require('./sync.update.distributor.user.js')
const adminUsers = require('./sync.admin.user.js')
const updateAdminUsers = require('./sync.update.admin.user.js')
const batch = require('./sync.batch.js')
const paymentModes = require('./sync.payment_mode.js')
const updateReplinishment = require('./sync.updatereplisnishment.js')

syncAll = async () => {
  let log = ''
  let tDate = new Date()
  try {
    debugger

    // =========== Login ===========
    log = tDate + ' \nstart login \n'
    const login = await Login.login()
    if (login.status == 'error') {
    throw {message: login.msg}
    } else {
    log += login.msg + ' \nend login \n\n'
    }
    
    // =========== Distributor Documents ===========
    
    log += new Date() + '\nstart syncing Distributors Documents \n'
    const syncDistDoc = await distDoc.distDocs()
    if (syncDistDoc.status == 'error') {
      throw {message: syncDistDoc.msg}
    } else {
      log += syncDistDoc.msg + ' \nend syncing Distributors Documents \n\n'
    }
    
    // =========== Logs Entries ===========
    
    const readDir = await fs.readdir(logsConfig.getFilePath)
    const fileName = 'logs' + tDate.getDate() + (tDate.getMonth()+1) + tDate.getFullYear() + '.txt'
    let isFile = 0
    readDir.forEach(async (file) => {
      if (fileName == file) {
        isFile = 1
      }
    })

    if (isFile == 1) {
      await fs.appendFile(logsConfig.getFilePath + fileName, log)
    } else {
      await fs.writeFile(logsConfig.getFilePath + fileName, log)
    }
    console.log('All processes synced successfully')

  } catch (error) {

    // =========== Exception ===========

    log += 'Error: ' + error.message + ' \n\n'
    const readDir = await fs.readdir(logsConfig.getFilePath)
    const fileName = 'logs' + tDate.getDate() + (tDate.getMonth()+1) + tDate.getFullYear() + '.txt'
    let isFile = 0
    readDir.forEach(async (file) => {
      if (fileName == file) {
        isFile = 1
      }
    })
    if (isFile == 1) {
      await fs.appendFile(logsConfig.getFilePath + fileName, log)
    } else {
      await fs.writeFile(logsConfig.getFilePath + fileName, log)
    }
    console.log(error.message)

  }

};


syncAll();

