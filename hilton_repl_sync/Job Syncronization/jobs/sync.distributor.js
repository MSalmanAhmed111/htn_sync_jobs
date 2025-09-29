var oracledb = require("oracledb");
// const db = require('../utils/orcale.db.utils');
const fetch = require("node-fetch");
const { json } = require("body-parser");
const frappeConfig = require("../config/frappe.config");
const postgres_db = require("../utils/postgres.db.utils");

const getDistributors = async (db) => {
  let results = await db.query("select * from distributor where IS_UPLOAD='N'");
  return results;
};

const updateDistributors = async (db, id, comp_code) => {
  const distributor = await db.model({
    table: "DISTRIBUTOR",
    id: ["code", "comp_code"],
    idType: oracledb.STRING,
  });

  const d = await distributor.query(
    "select * from distributor where CODE=@rdistcode and COMP_CODE=@comp_code",
    { rdistcode: id, comp_code: comp_code }
  );

  var dist = d[0];
  dist.is_upload = "Y";
  return dist.save();
};

exports.distrbutors = async (db) => {
  try {
    const distributors = await getDistributors(db);

    if (distributors.length <= 0) {
      return {
        status: "success",
        msg: "Distributors are already synced",
      };
    }
    const rows = await postgres_db("ODOSTEST1.DISTRIBUTOR")
      .insert(
        distributors.map((dist) => ({
          RDISTCODE: dist.rdistcode,
          SDISTCODE: dist.sdistcode,
          COMMENTS: dist.comments,
          DIST_TYPE: dist.dist_type,
          RATING: dist.rating,
          TOWN: dist.town,
          NAME: dist.name,
          CODE: dist.code,
          ACTIVE: dist.active,
          USER_PASS: dist.user_pass,
          USER_ID: dist.user_id,
          IS_UPLOAD: "Y",
          IS_CREDIT: dist.is_credit,
          COMP_CODE: dist.comp_code,
          STAXREG: dist.staxreg,
          SAPCODE: dist.sapcode,
          ADVANCE_TAX: dist.advance_tax,
          FILER: dist.filer,
        }))
      )
      .returning("*");
    if (rows.length > 0) {
      let promiseError = "";
      await distributors
        .reduce(async (previousPromise, dist) => {
          await previousPromise;

          return updateDistributors(db, dist.code, dist.comp_code);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "Distributors synced successfully. " };
    } else {
      throw { message: "Error inserting data in distributors" };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
