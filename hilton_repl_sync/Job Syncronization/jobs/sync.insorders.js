const oracledb = require("oracledb");
const fetch = require("node-fetch");
// const db = require('../utils/orcale.db.utils');
const frappeConfig = require("../config/frappe.config");
const { get } = require("mongoose");
let countDetail = 0;

const saveSpecialOrder = async (action, data, db) => {
  var pOrder = await db.model({
    table: "INS_PORDER_MASTER",
    id: "DOCNO",
    idType: oracledb.STRING,
  });
  var pOrderDetail = await db.model({
    table: "INS_PORDER_DETAIL",
    id: "INS_DETAIL_NUMBER",
    idType: oracledb.STRING,
  });

  const count = await pOrder.query(
    "SELECT max(seq_id) as count from INS_PORDER_MASTER"
  );
  const detailCount = await pOrderDetail.query(
    "SELECT COUNT(*) as count from INS_PORDER_DETAIL"
  );
  countDetail = detailCount[0].count;
  const seqID = parseInt(count[0].count) + 1;

  if (action == "add") {
    var pOrd = pOrder({});
    pOrd.SEQ_ID = seqID;
  } else {
    const d = await pOrder.query(
      "select * from INS_PORDER_MASTER where DOCNO=@seq_id",
      {
        seq_id: data.name,
      }
    );
    var pOrd = d[0];
    pOrd.SEQ_ID = data.trans_id;
  }

  pOrd.comp_code = data.COMP_CODE;
  pOrd.dist = data.DIST;
  pOrd.year = data.YEAR;
  pOrd.mon = data.MON;
  pOrd.trn_date = new Date(data.TRN_DATE);
  pOrd.remarks = data.REMARKS ? data.REMARKS.slice(0, 200) : data.REMARKS;
  pOrd.post = data.POST;
  pOrd.IS_DOWNLOAD = "Y";
  pOrd.created_by = data.CREATED_BY;
  pOrd.created_date = new Date(data.CREATED_DATE);
  pOrd.modified_by = data.MODIFIED_BY;
  pOrd.modified_date = new Date(data.MODIFIED_DATE);
  pOrd.so_gen_date = new Date(data.CREATED_DATE);
  pOrd.so_generate = "Y";
  pOrd.docno = data.DOCNO;

  pOrd.items = [];

  data.institutional_order_detail.forEach(async (pOrdd, i) => {
    if (action == "add") {
      var pod = pOrderDetail({});
      pod.SEQ_ID = seqID;
    } else {
      const p = await pOrderDetail.query(
        "select * from INS_PORDER_DETAIL where INS_DETAIL_NUMBER=@seq_id",
        {
          seq_id: pOrdd.name,
        }
      );
      var pod = p[0];
      pod.SEQ_ID = pOrdd.trn_no;
    }

    pod.comp_code = pOrdd.COMP_CODE;
    pod.dist = pOrdd.DIST;
    pod.year = pOrdd.YEAR;
    pod.mon = pOrdd.MON;
    pod.product = pOrdd.PRODUCT;
    pod.ord_qty = pOrdd.ORD_QTY.toFixed(2);
    pod.mstr_crtn = pOrdd.MSTR_CRTN;
    pod.pack_size = pOrdd.PACK_SIZE;
    pod.rate = pOrdd.RATE;
    pod.value = pOrdd.VALUE;
    pod.dsit_ordr_value = pOrdd.DSIT_ORDR_VALUE;
    pod.dist_ordr_qty = pOrdd.DIST_ORDR_QTY;
    pod.tot_qty = pOrdd.TOT_QTY;
    pod.tot_value = pOrdd.TOT_VALUE;
    pod.created_by = pOrdd.CREATED_BY;
    pod.created_date = new Date(pOrdd.CREATED_DATE);
    pod.modified_by = pOrdd.MODIFIED_BY;
    pod.modified_date = new Date(pOrdd.MODIFIED_DATE);
    pod.salestaxper = pOrdd.SALESTAXPER;
    pod.addsurc = pOrdd.ADDSURC;
    pod.docno = data.DOCNO;
    pod.ins_detail_number = data.DOCNO;

    pOrd.items.push(pod);
  });

  return pOrd.save();
};

exports.insOrders = async (db) => {
  try {
    const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.get_institutional_orders`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        cookie: "sid=" + frappeConfig.sid,
      },
    });
    const get_data = await response.json();

    let updt_data = [];
    var specialOrder = await db.model({
      table: "INS_PORDER_MASTER",
      id: "SEQ_ID",
      idType: oracledb.STRING,
    });
    const count = await specialOrder.query(
      "SELECT COUNT(*) as count from INS_PORDER_MASTER"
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
        TempData = data;
        return saveSpecialOrder(action, data, db);
      }, Promise.resolve())
      .catch((err) => {
        promiseError =
          err.message +
          "  " +
          TempData.name +
          " " +
          TempData.comp_code +
          " " +
          TempData.dist +
          " " +
          TempData.mon +
          " " +
          TempData.year +
          " Seq:=" +
          TempData.seq_id +
          " " +
          TempData.institutional_order_detail[0].seq_id;
      });
    if (promiseError != "") {
      throw { message: promiseError };
    }
    const send_url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.update_institutional_orders`;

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
      return {
        status: "success",
        msg: "Institutional Order synced successfully",
      };
    } else {
      throw { message: get_status.message };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
