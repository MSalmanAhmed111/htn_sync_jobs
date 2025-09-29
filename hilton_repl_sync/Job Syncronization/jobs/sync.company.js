var oracledb = require("oracledb");
const fetch = require("node-fetch");
// const db = require('../utils/orcale.db.utils');
const frappeConfig = require("../config/frappe.config");
const postgres_db = require("../utils/postgres.db.utils");

const getCompanies = async (db) => {
  let results = await db.query("select * from COMPANY where IS_UPLOAD='N'");
  return results;
};

const updateCompany = async (db, id) => {
  const company = await db.model({
    table: "COMPANY",
    id: "COMP_CODE",
    idType: oracledb.STRING,
  });

  const d = await company.query(
    "select * from Company where COMP_CODE=@comp_code",
    { comp_code: id }
  );
  var comp = d[0];
  comp.COMP_CODE = id;
  comp.is_upload = "Y";
  return comp.save();
};

exports.company = async (db) => {
  try {
    const companies = await getCompanies(db);
    if (companies.length <= 0) {
      return {
        status: "success",
        msg: "Comapnies are already synced",
      };
    }
    const rows = await postgres_db("ODOSTEST1.COMPANY")
      .insert(
        companies.map((company) => ({
          COMP_CODE: company.comp_code,
          COMP_SHT_DESC: company.comp_sht_desc,
          COMP_DESC: company.comp_desc,
          IS_UPLOAD: "Y",
          DISPLAY_ORDER: company.display_order,
        }))
      )
      .returning("*");
    if (rows.length > 0) {
      let promiseError = "";
      await companies
        .reduce(async (previousPromise, comp) => {
          await previousPromise;
          return updateCompany(db, comp.comp_code);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "Companies synced successfully" };
    } else {
      throw { message: "Error inserting data in company" };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
