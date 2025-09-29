var oracledb = require("oracledb");
const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
const postgresDb = require("../utils/postgres.db.utils");

const getDistributorUsers = async (db) => {
  let results = await db.query(
    "SELECT dus.*, dm.COMP_CODE as dm_comp_code, dm.ACT_DIST as dm_act_dist, dm.USER_ID as dm_user_id FROM DIST_USER_SETUP dus INNER JOIN DIST_MAP dm ON dus.USER_ID=dm.USER_ID WHERE dus.IS_UPLOAD = 'N'"
  );
  return results;
};

const updateDistributorUsers = async (db, id) => {
  const distributor = await db.model({
    table: "DIST_USER_SETUP",
    id: "user_id",
    idType: oracledb.STRING,
  });

  const d = await distributor.query(
    "select * from DIST_USER_SETUP where USER_ID=@id",
    { id: id }
  );

  var dist = d[0];
  dist.is_upload = "Y";
  return dist.save();
};

exports.distrbutorUsers = async (db) => {
  try {
    const distributorUsers = await getDistributorUsers(db);

    if (distributorUsers.length <= 0) {
      return {
        status: "success",
        msg: "Distributor Users are already synced",
      };
    }
    const rows = await postgresDb("ODOSTEST1.DIST_USER_SETUP")
      .insert(
        distributorUsers.map((dist) => ({
          MODIFIED_DATE: dist.modified_date,
          MODIFIED_BY: dist.modified_by,
          CREATED_DATE: dist.created_date,
          CREATED_BY: dist.created_by,
          ACTIVE: dist.active,
          USER_PASS: dist.user_pass,
          USER_ID: dist.user_id,
          DIST_NAME: dist.dist_name,
          IS_UPLOAD: "Y",
          IS_CREDIT: dist.is_credit,
          USER_TYPE: dist.user_type,
          P_USER_ID: dist.p_user_id,
        }))
      )
      .returning("*");

    await postgresDb("ODOSTEST1.DIST_MAP").insert(
      distributorUsers.map((dist) => ({
        COMP_CODE: dist.dm_comp_code,
        ACT_DIST: dist.dm_act_dist,
        USER_ID: dist.dm_user_id,
      }))
    );

    if (rows.length > 0) {
      let promiseError = "";
      await distributorUsers
        .reduce(async (previousPromise, dist) => {
          await previousPromise;
          return updateDistributorUsers(db, dist.user_id);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return {
        status: "success",
        msg: "Distributor Users synced successfully.",
      };
    } else {
      throw { message: "Error inserting data in distributor user" };
    }
  } catch (error) {
    c;
    return { status: "error", msg: error.message };
  }
};

// run();
