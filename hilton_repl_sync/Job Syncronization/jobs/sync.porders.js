const oracledb = require("oracledb");
const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
const postgres_db = require("../utils/postgres.db.utils");

const savePOrder = async (action, data, db) => {
  var pOrder = await db.model({
    table: "PORDER_MASTER",
    id: ["COMP_CODE", "DIST", "YEAR", "MON", "SEQ_ID"],
    idType: oracledb.STRING,
  });
  var pOrderDetail = await db.model({
    table: "PORDER_DETAIL",
    id: ["COMP_CODE", "DIST", "YEAR", "MON", "SEQ_ID"],
    idType: oracledb.STRING,
  });
  var pOrderPayment = await db.model({
    table: "PORDER_PAYMENT",
    id: ["COMP_CODE", "DIST", "YEAR", "MON", "SEQ_ID", "PAY_ID"],
    idType: oracledb.STRING,
  });

  if (action == "add") {
    var pOrd = pOrder({});
  } else {
    const d = await pOrder.query(
      "select * from PORDER_MASTER where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id",
      {
        code: data.comp_code,
        dist: data.dist,
        year: data.year,
        mon: data.mon,
        seq_id: data.seq_id,
      }
    );
    var pOrd = d[0];
  }

  pOrd.comp_code = data.COMP_CODE;
  pOrd.dist = data.DIST;
  pOrd.year = data.YEAR;
  pOrd.mon = data.MON;
  pOrd.seq_id = data.SEQ_ID;
  pOrd.trn_date = new Date(data.TRN_DATE);
  pOrd.remarks = data.REMARKS ? data.REMARKS.slice(0, 99) : data.REMARKS;
  pOrd.post = data.POST;
  pOrd.IS_DOWNLOAD = "Y";
  pOrd.is_credit = data.IS_CREDIT;
  pOrd.created_by = data.CREATED_BY;
  pOrd.created_date = new Date(data.CREATED_DATE);
  pOrd.modified_by = data.MODIFIED_BY;
  pOrd.modified_date = new Date(data.MODIFIED_DATE);
  pOrd.so_gen_date = new Date(data.MODIFIED_DATE);
  pOrd.so_generate = "Y";
  pOrd.so_po = "";
  pOrd.docno = data.DOCNO;

  pOrd.items = [];

  data.porder_details.forEach(async (pOrdd) => {
    if (action == "add") {
      var pod = pOrderDetail({});
    } else {
      const p = pOrderDetail.query(
        "select * from PORDER_DETAIL where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id",
        {
          code: pOrdd.comp_code,
          dist: pOrdd.dist,
          year: pOrdd.year,
          mon: pOrdd.mon,
          seq_id: pOrdd.seq_id,
        }
      );
      var pod = p[0];
    }

    pod.comp_code = pOrdd.COMP_CODE;
    pod.dist = pOrdd.DIST;
    pod.year = pOrdd.YEAR;
    pod.mon = pOrdd.MON;
    pod.seq_id = pOrdd.SEQ_ID;
    pod.product = pOrdd.PRODUCT ? pOrdd.PRODUCT.slice(0, 149) : pOrdd.PRODUCT;
    pod.ord_qty = pOrdd.ORD_QTY.toFixed(2);
    pod.mstr_crtn = pOrdd.MSTR_CRTN
      ? pOrdd.MSTR_CRTN.slice(0, 9)
      : pOrdd.MSTR_CRTN;
    pod.pack_size = pOrdd.PACK_SIZE
      ? pOrdd.PACK_SIZE.slice(0, 9)
      : pOrdd.PACK_SIZE;
    pod.rate = pOrdd.RATE;
    pod.value = pOrdd.VALUE;
    pod.dsit_ordr_value = pOrdd.DSIT_ORDR_VALUE;
    pod.dist_ordr_qty = pOrdd.DIST_ORDR_QTY.toFixed(2);
    pod.tot_qty = pOrdd.TOT_QTY.toFixed(2);
    pod.tot_value = pOrdd.TOT_VALUE;
    pod.created_by = pOrdd.CREATED_BY
      ? pOrdd.CREATED_BY.slice(0, 39)
      : pOrdd.CREATED_BY;
    pod.created_date = new Date(pOrdd.CREATED_DATE);
    pod.modified_by = pOrdd.MODIFIED_BY;
    pod.modified_date = new Date(pOrdd.MODIFIED_DATE);
    pod.avail_status = pOrdd.AVAIL_STATUS;
    pod.pack_status = pOrdd.PACK_STATUS;
    pod.salestaxper = pOrdd.SALESTAXPER;
    pod.addsurc = pOrdd.ADDSURC;
    pod.adv_tax_per = pOrdd.ADV_TAX_PER;
    pod.adv_tax_amount = pOrdd.ADV_TAX_AMMOUNT;

    pOrd.items.push(pod);
  });

  data.proposed_order_payment.forEach(async (pop) => {
    if (action == "add") {
      var pordp = pOrderPayment({});
    } else {
      const po = pOrderPayment.query(
        "select * from PORDER_PAYMENT where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id and PAY_ID=@pay_id",
        {
          code: pop.comp_code,
          dist: pop.dist,
          year: pop.year,
          mon: pop.mon,
          seq_id: pop.seq_id,
          pay_id: pop.payment_mode,
        }
      );
      var pordp = po[0];
    }
    pordp.comp_code = pop.COMP_CODE;
    pordp.dist = pop.DIST;
    pOrd.year = data.YEAR;
    pordp.mon = pop.MON;
    pordp.seq_id = pop.SEQ_ID;
    pordp.pay_id = pop.PAY_ID;
    pordp.pay_no = pop.PAY_NO;
    pordp.pay_amt = pop.PAY_AMT;
    pordp.created_by = pop.CREATED_BY;
    pordp.created_date = new Date(pop.CREATED_DATE);
    pordp.modified_by = pop.MODIFIED_BY;
    pordp.modified_date = new Date(pop.MODIFIED_DATE);

    pOrd.items.push(pordp);
  });

  return pOrd.save();
};

exports.pOrders = async (db) => {
  try {
    const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.get_porders`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        cookie: "sid=" + frappeConfig.sid,
      },
    });
    const get_data = await response.json();

    //const get_data = await postgres_db("ODOSTEST1.PORDER_MASTER").select("*");

    let promiseError = "";
    let tempdata;
    await get_data.message
      .reduce(async (previousPromise, data) => {
        tempdata = data;
        let action = "add";
        if (data.is_created != "No") {
          action = "update";
        }
        await previousPromise;
        return savePOrder(action, data, db);
      }, Promise.resolve())
      .catch((err) => {
        promiseError = err.message + tempdata.modified_by;
      });
    if (promiseError != "") {
      throw { message: promiseError };
    }

    const send_url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.update_porders`;

    const data = {
      data: JSON.stringify(get_data.message),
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
      return { status: "success", msg: "Proposed Order synced successfully" };
    } else {
      throw { message: get_status.message };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// pOrders();
