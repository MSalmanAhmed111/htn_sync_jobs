const db = require("../utils/orcale.db.utils");
const pOrders = require("./sync.porders.js");
const claimOrders = require("./sync.claimorders.js");
const company = require("./sync.company.js");
const distrbutors = require("./sync.distributor.js");
const insOrders = require("./sync.insorders.js");
const products = require("./sync.product.js");
const rejClaimOrders = require("./sync.rej.claimorders.js");
const rejInsOrders = require("./sync.rej.insorders.js");
const rejPOrders = require("./sync.rej.porders.js");
const rejSpecialOrders = require("./sync.rej.specialorders.js");
const specialOrders = require("./sync.specialorders.js");
const distDoc = require("./sync.dist.doc.js");
const fs = require("fs").promises;
const Login = require("../utils/login.frappe.utils.js");
const logsConfig = require("./../config/logs.config");
const distributorUsers = require("./sync.distributor.user.js");
const updateDistributorUsers = require("./sync.update.distributor.user.js");
const adminUsers = require("./sync.admin.user.js");
const updateAdminUsers = require("./sync.update.admin.user.js");
const batch = require("./sync.batch.js");
const paymentModes = require("./sync.payment_mode.js");
const updateReplinishment = require("./sync.updatereplisnishment.js");

exports.syncAll = async () => {
  try {
    let log = "";
    let tDate = new Date();
    try {
      debugger;

      // =========== Login ===========
      log = tDate + " \nstart login \n";
      const login = await Login.login();
      if (login.status == "error") {
        throw { message: login.msg };
      } else {
        log += login.msg + " \nend login \n\n";
      }

      // =========== Companies ===========
      log += new Date() + "\nstart syncing companies \n";
      const syncComp = await company.company(db);
      if (syncComp.status == "error") {
        throw { message: syncComp.msg };
      } else {
        log += syncComp.msg + " \nend syncing companies \n\n";
      }
      // =========== Replinishment ===========

      log += new Date() + "\nstart syncing Replinishment \n";
      const syncRep = await updateReplinishment.syncReplinishment(db);
      if (syncRep.status == "error") {
        throw { message: syncRep.msg };
      } else {
        log += syncRep.msg + " \nend syncing Replinishment \n\n";
      }

      // =========== Distributors ===========

      log += new Date() + "\nstart syncing distributors \n";
      const syncDist = await distrbutors.distrbutors(db);
      if (syncDist.status == "error") {
        throw { message: syncDist.msg };
      } else {
        log += syncDist.msg + " \nend syncing distributors \n\n";
      }

      // =========== Products ===========

      log += new Date() + "\nstart syncing products \n";
      const syncPrd = await products.products(db);
      if (syncPrd.status == "error") {
        throw { message: syncPrd.msg };
      } else {
        log += syncPrd.msg + " \nend syncing products \n\n";
      }

      // =========== Distributor Users ===========

      log += new Date() + "\nstart syncing distributor users \n";
      const syncDU = await distributorUsers.distrbutorUsers(db);
      if (syncDU.status == "error") {
        F;
        throw { message: syncDU.msg };
      } else {
        log += syncDU.msg + " \nend syncing distributor users \n\n";
      }

      // =========== Update Distributor Users ===========

      log += new Date() + "\nstart update syncing distributor users \n";
      const syncUDU = await updateDistributorUsers.distrbutorUsers(db);
      if (syncUDU.status == "error") {
        throw { message: syncUDU.msg };
      } else {
        log += syncUDU.msg + " \nend update syncing distributor users \n\n";
      }

      // =========== Admin Users ===========

      log += new Date() + "\nstart syncing admin users \n";
      const syncAU = await adminUsers.adminUsers(db);
      if (syncAU.status == "error") {
        throw { message: syncAU.msg };
      } else {
        log += syncAU.msg + " \nend syncing admin users \n\n";
      }

      // =========== Update Admin Users ===========

      log += new Date() + "\nstart update syncing admin users \n";
      const syncUAU = await updateAdminUsers.updateAdminUsers(db);
      if (syncUAU.status == "error") {
        throw { message: syncUAU.msg };
      } else {
        log += syncUAU.msg + " \nend update syncing admin users \n\n";
      }

      // =========== Batch ===========

      log += new Date() + "\nstart syncing batch \n";
      const syncBatch = await batch.batch(db);
      if (syncBatch.status == "error") {
        throw { message: syncBatch.msg };
      } else {
        log += syncBatch.msg + " \nend syncing batch \n\n";
      }

      // =========== Payment Modes ===========

      log += new Date() + "\nstart syncing payment modes \n";
      const syncPM = await paymentModes.paymentModes(db);
      if (syncPM.status == "error") {
        throw { message: syncPM.msg };
      } else {
        log += syncPM.msg + " \nend syncing payment modes \n\n";
      }

      // =========== Rejected Claim Orders ===========

      log += new Date() + "\nstart syncing Rejected Claim Orders \n";
      const syncRejCO = await rejClaimOrders.rejClaimOrders(db);
      if (syncRejCO.status == "error") {
        throw { message: syncRejCO.msg };
      } else {
        log += syncRejCO.msg + " \nend syncing Rejected Claim Orders \n\n";
      }

      // =========== Rejected Institutional Orders ===========

      log += new Date() + "\nstart syncing Rejected Institutional Orders \n";
      const syncRejIO = await rejInsOrders.rejInsOrders(db);
      if (syncRejIO.status == "error") {
        throw { message: syncRejIO.msg };
      } else {
        log +=
          syncRejIO.msg + " \nend syncing Rejected Institutional Orders \n\n";
      }

      // =========== Rejected Proposed Orders ===========

      log += new Date() + "\nstart syncing Rejected Proposed Orders \n";
      const syncRejPO = await rejPOrders.rejPOrders(db);
      if (syncRejPO.status == "error") {
        throw { message: syncRejPO.msg };
      } else {
        log += syncRejPO.msg + " \nend syncing Rejected Proposed Orders \n\n";
      }

      // =========== Rejected Special Orders ===========

      log += new Date() + "\nstart syncing Rejected Special Orders \n";
      const syncRejSO = await rejSpecialOrders.rejSpecialOrders(db);
      if (syncRejSO.status == "error") {
        throw { message: syncRejSO.msg };
      } else {
        log += syncRejSO.msg + " \nend syncing Rejected Special Orders \n\n";
      }

      // =========== Proposed Orders ===========

      log += new Date() + "\nstart syncing Proposed Orders \n";
      const syncPO = await pOrders.pOrders(db);
      if (syncPO.status == "error") {
        throw { message: syncPO.msg };
      } else {
        log += syncPO.msg + " \nend syncing Proposed Orders \n\n";
      }

      // =========== Special Orders ===========

      log += new Date() + "\nstart syncing Special Orders \n";
      const syncSO = await specialOrders.specialOrders(db);
      if (syncSO.status == "error") {
        throw { message: syncSO.msg };
      } else {
        log += syncSO.msg + " \nend syncing Special Orders \n\n";
      }

      // =========== Claim Orders ===========

      log += new Date() + "\nstart syncing Claim Orders \n";
      const syncCO = await claimOrders.claimOrders(db);
      if (syncCO.status == "error") {
        throw { message: syncCO.msg };
      } else {
        log += syncCO.msg + " \nend syncing Claim Orders \n\n";
      }

      // =========== Institutional Orders ===========

      log += new Date() + "\nstart syncing Institutional Orders \n";
      const syncIO = await insOrders.insOrders(db);
      if (syncIO.status == "error") {
        throw { message: syncIO.msg };
      } else {
        log += syncIO.msg + " \nend syncing Institutional Orders \n\n";
      }

      // =========== Distributor Documents ===========

      log += new Date() + "\nstart syncing Distributors Documents \n";
      const syncDistDoc = await distDoc.distDocs();
      if (syncDistDoc.status == "error") {
        throw { message: syncDistDoc.msg };
      } else {
        log += syncDistDoc.msg + " \nend syncing Distributors Documents \n\n";
      }

      // =========== Logs Entries ===========

      const readDir = await fs.readdir(logsConfig.getFilePath);
      const fileName =
        "logs" +
        tDate.getDate() +
        (tDate.getMonth() + 1) +
        tDate.getFullYear() +
        ".txt";
      let isFile = 0;
      readDir.forEach(async (file) => {
        if (fileName == file) {
          isFile = 1;
        }
      });

      if (isFile == 1) {
        await fs.appendFile(logsConfig.getFilePath + fileName, log);
      } else {
        await fs.writeFile(logsConfig.getFilePath + fileName, log);
      }
      console.log("All processes synced successfully");
    } catch (error) {
      // =========== Exception ===========

      log += "Error: " + error.message + " \n\n";
      const readDir = await fs.readdir(logsConfig.getFilePath);
      const fileName =
        "logs" +
        tDate.getDate() +
        (tDate.getMonth() + 1) +
        tDate.getFullYear() +
        ".txt";
      let isFile = 0;
      readDir.forEach(async (file) => {
        if (fileName == file) {
          isFile = 1;
        }
      });
      if (isFile == 1) {
        await fs.appendFile(logsConfig.getFilePath + fileName, log);
      } else {
        await fs.writeFile(logsConfig.getFilePath + fileName, log);
      }
      console.log(error.message);
    }
  } catch (error) {
    console.log(error);
  }
};

//syncAll();
