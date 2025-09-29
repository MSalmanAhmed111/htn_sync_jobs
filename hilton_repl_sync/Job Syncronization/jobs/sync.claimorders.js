const oracledb = require("oracledb");
const fetch = require("node-fetch");
// const db = require('../utils/orcale.db.utils');
const frappeConfig = require("../config/frappe.config");

const saveClaimOrder = async (action, data, db) => {
  var cOrder = await db.model({
    table: "SORDER_MASTER",
    id: "trn_no",
    idType: oracledb.STRING,
  });
  var cOrderDetail = await db.model({
    table: "SORDER_DETAIL",
    id: ["id", "trn_no"],
    idType: oracledb.STRING,
  });

  const count = await cOrder.query(
    "SELECT max(trn_no) as count from SORDER_MASTER"
  );

  if (action == "add") {
    var cOrd = cOrder({});
    cOrd.trn_no = count[0].count + 1;
  } else {
    const d = await cOrder.query(
      "select * from SORDER_MASTER where TRN_NO=@code",
      { code: data.TRN_NO }
    );
    var cOrd = d[0];
    // console.log(cOrd)
    cOrd.trn_no = data.TRN_NO;
  }

  cOrd.comp_code = data.COMP_CODE;
  cOrd.dist = data.DIST;
  cOrd.claimtype = data.CLAIM_TYPE;
  cOrd.trn_date = new Date(data.TRN_DATE);
  cOrd.remarks = data.REMARKS;
  cOrd.post = data.POST;
  cOrd.is_download = "Y";
  cOrd.created_by = data.CREATED_BY;
  cOrd.created_date = new Date(data.CREATED_DATE);
  cOrd.modified_by = data.MODIFIED_BY;
  cOrd.modified_date = new Date(data.MODIFIED_DATE);
  // cOrd.so_gen_date = new Date(data.creation)
  cOrd.so_generate = "";
  cOrd.claim_order_no = data.TRN_NO;

  cOrd.items = [];

  var detailCount = await cOrderDetail.query(
    "select max(id) as count from SORDER_DETAIL"
  );

  data.claim_order_detail.forEach(async (cOrdd, i) => {
    if (action == "add") {
      var cod = cOrderDetail({});
      cod.id = detailCount[0].count + (i + 1);
      cod.trn_no = count[0].count + 1;
    } else {
      const p = await cOrderDetail.query(
        "select * from SORDER_DETAIL where TRN_NO=@code and ID=@id",
        { code: cOrdd.trn_no, id: i + 1 }
      );
      // const p = await cOrderDetail.query('select * from SORDER_DETAIL where TRN_NO=6')
      // console.log('select * from SORDER_DETAIL where TRN_NO=@code and id=@id', {code:cOrdd.trn_no,id:i+1})
      var cod = p[0];
      // console.log(cod)
      cod.id = i + 1;
      cod.trn_no = cOrdd.trn_no;
    }

    cod.comp_code = cOrdd.COMP_CODE;
    cod.product = cOrdd.PRODUCT;
    cod.batchno = cOrdd.BATCHNO;
    cod.claim_comp_code = cOrdd.CLAIM_COMP_CODE;
    cod.expirydate = new Date(cOrdd.EXPIRYDATE);
    cod.ord_qty = cOrdd.ORD_QTY;
    cod.mstr_crtn = cOrdd.MSTR_CRTN;
    cod.pack_size = cOrdd.PACK_SIZE;
    cod.rate = cOrdd.RATE;
    cod.value = cOrdd.VALE;
    cod.app_claim_price = cOrdd.APP_CLAIM_PRICE;
    cod.app_claim_qty = cOrdd.APP_CLAIM_QTY;
    cod.app_claim_value = cOrdd.APP_CLAIM_VALUE;
    cod.rej_claim_qty = cOrdd.REJ_CLAIM_QTY;
    cod.rej_claim_value = cOrdd.REJ_CLAIM_VALUE;
    cod.invoice_no = cOrdd.INVOICE_NO;
    cod.remarks = cOrdd.REMARKS;
    cod.tot_qty = cOrdd.TOT_QTY;
    cod.tot_value = cOrdd.TOT_VALUE;
    cod.tot_appclaim_qty = cOrdd.TOT_APPCLAIM_QTY;
    cod.tot_appclaim_value = cOrdd.TOT_APPCLAIM_VALUE;
    cod.tot_rejclaim_value = cOrdd.TOT_REJCLAIM_VALUE;
    cod.tot_rekclaim_value = cOrdd.TOT_REKCLAIM_VALUE;
    cod.created_by = cOrdd.CREATED_BY;
    cod.created_date = new Date(cOrdd.CREATED_DATE);
    cod.modified_by = cOrdd.MODIFIED_BY;
    cod.modified_date = new Date(cOrdd.MODIFIED_DATE);
    //cod.claim_detail_no = cOrdd.name
    cod.claim_detail_no = data.TRN_NO;

    cOrd.items.push(cod);
  });

  return cOrd.save();
};

exports.claimOrders = async (db) => {
  try {
    const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.get_claim_order`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        cookie: "sid=" + frappeConfig.sid,
      },
    });
    const get_data = await response.json();

    let updt_data = [];
    var claimOrder = await db.model({
      table: "SORDER_MASTER",
      id: "TRN_NO",
      idType: oracledb.STRING,
    });
    const count = await claimOrder.query(
      "SELECT COUNT(*) as count from SORDER_MASTER"
    );
    let data_count = count[0].count;
    let promiseError = "";
    await get_data.message
      .reduce(async (previousPromise, data) => {
        let action = "add";
        if (data.trans_id != undefined) {
          action = "update";
          updt_data.push({ name: data.name, trn_no: data.trans_id });
        } else {
          updt_data.push({ name: data.name, trn_no: (data_count += 1) });
        }
        await previousPromise;
        return saveClaimOrder(action, data, db);
      }, Promise.resolve())
      .catch((err) => {
        promiseError = err.message;
      });
    if (promiseError != "") {
      throw { message: promiseError };
    }

    const send_url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.update_claim_orders`;

    const data = {
      data: JSON.stringify(updt_data),
    };

    const send_data = await fetch(send_url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: "sid=" + frappeConfig.sid,
      },
      body: JSON.stringify(data),
    });

    const get_status = await send_data.json();

    if (get_status.message == "success") {
      return { status: "success", msg: "Claim Order synced successfully" };
    } else {
      throw { message: get_status.message };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
