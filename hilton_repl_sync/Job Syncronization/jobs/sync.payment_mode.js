var oracledb = require("oracledb");
const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
const postgresDb = require("../utils/postgres.db.utils");

const getPaymentModes = async (db) => {
  let results = await db.query("select * from PAY_TYPE where IS_UPLOAD='N'");
  return results;
};

const updatePaymentMode = async (db, id) => {
  const pm = await db.model({
    table: "PAY_TYPE",
    id: "PAY_ID",
    idType: oracledb.STRING,
  });

  const d = await pm.query("select * from PAY_TYPE where PAY_ID=@id", {
    id: id,
  });
  var comp = d[0];
  comp.PAY_ID = id;
  comp.is_upload = "Y";
  return comp.save();
};

exports.paymentModes = async (db) => {
  try {
    const pmData = await getPaymentModes(db);

    if (pmData.length <= 0) {
      return {
        status: "success",
        msg: "Payment Modes are already synced",
      };
    }
    const rows = await postgresDb("ODOSTEST1.PAY_TYPE").insert(
      pmData.map((payment) => ({
        PAY_ID: payment.pay_id,
        PAY_DESC: payment.pay_desc,
        ACTIVE: payment.active,
        IS_UPLOAD: "Y",
      }))
    );
    if (rows.length > 0) {
      let promiseError = "";
      await pmData
        .reduce(async (previousPromise, comp) => {
          await previousPromise;
          return updatePaymentMode(db, comp.pay_id);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "payment modes synced successfully" };
    } else {
      throw { message: "Error inserting data in Pay Modes" };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
