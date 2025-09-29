var oracledb = require("oracledb");
const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");

const getAdminUsers = async (db) => {
  let results = await db.query(
    "SELECT dus.*, dm.DIST_ID as dm_dist_id, dm.OTH_USER_ID as dm_user_id, dm.IS_UPLOAD as dm_is_upload FROM USER_SETUP dus INNER JOIN OTH_USER_MAP dm ON dus.USER_ID=dm.OTH_USER_ID WHERE dm.IS_UPLOAD = 'N'"
  );
  return results;
};

const updateAdminUsers = async (db, id) => {
  const distributor = await db.model({
    table: "OTH_USER_MAP",
    id: "oth_user_id",
    idType: oracledb.STRING,
  });

  const d = await distributor.query(
    "select * from OTH_USER_MAP where OTH_USER_ID=@id",
    { id: id }
  );

  var dist = d[0];
  dist.is_upload = "Y";
  return dist.save();
};

exports.adminUsers = async (db) => {
  try {
    const adminUsers = await getAdminUsers(db);

    const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.user_setups`;
    const data = {
      data: JSON.stringify(adminUsers),
    };
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: "sid=" + frappeConfig.sid,
      },
      body: JSON.stringify(data),
    });
    const get_data = await response.json();
    if (get_data.message == "success") {
      let promiseError = "";
      await adminUsers
        .reduce(async (previousPromise, dist) => {
          await previousPromise;
          return updateAdminUsers(db, dist.dm_user_id);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "Admin Users synced successfully." };
    } else {
      throw { message: get_data.message };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
