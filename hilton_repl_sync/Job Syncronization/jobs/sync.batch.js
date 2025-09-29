const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
var oracledb = require("oracledb");
const postgres_db = require("../utils/postgres.db.utils");

const getBatch = async (db) => {
  let results = await db.query(
    "select * from VW_BATCHINF where IS_UPLOAD='N' and ROWNUM <= 100"
  );
  return results;
};

const updateBtach = async (db, id, batchNo) => {
  const batch = await db.model({
    table: "VW_BATCHINF",
    id: ["company", "batchno"],
    idType: oracledb.STRING,
  });

  const d = await batch.query(
    "select * from VW_BATCHINF where company=@comp_code and batchno=@batch_no",
    { comp_code: id, batch_no: batchNo }
  );
  var comp = d[0];
  comp.company = id;
  comp.batchno = batchNo;
  comp.is_upload = "Y";
  return comp.save();
};

exports.batch = async (db) => {
  try {
    const batchData = await getBatch(db);
    tempData = batchData;
    if (batchData.length <= 0) {
      return {
        status: "success",
        msg: "Batchs are already synced",
      };
    }
    const rows = await postgres_db("ODOSTEST1.BATCH")
      .insert(batchData.map((data) => ({
            DIST_CODE:data.distcode,
            CODE:data.code,
            BATCH_NO:data.batchno,
            EXP_DATE:data.expdate,
            COMP_CODE:data.company,
            RATE:data.rate,
            PCODE:data.pcode,
      })))
      .returning("*");
    if (rows.length > 0) {
      let promiseError = "";
      await batchData
        .reduce(async (previousPromise, comp) => {
          await previousPromise;
          return updateBtach(db, comp.company, comp.batchno);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "batch synced successfully" };
    } else {
      throw { message: get_data.message };
    }
  } catch (error) {
    return {
      status: "error",
      msg: error.message + " " + JSON.stringify(tempData),
    };
  }
};
