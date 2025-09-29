const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
const db = require("../utils/orcale.db.utils");
const logsConfig = require("./../config/logs.config");
const postgres_db = require("../utils/postgres.db.utils");
const fs = require("fs").promises;

// Sync Replinishment via Query
const replinishmentQuery = async (db) => {
  const nowDate = new Date();
  const curMonthDate = (
    "01-" +
    nowDate.toLocaleString("default", { month: "short" }) +
    "-" +
    nowDate.getFullYear().toString().substr(-2)
  ).toLowerCase();
  //const curMonthDate = ('01-jan-22')
  const replinishmentData = await db.query(
    `SELECT ROWNUM ,T.DIST DIST, dist_name, product, sdistcode, pname, sprdcode, discode, packsize, mstrcarton, distprice, '0' QTY, week, clos_qty, fort_night_sale, TO_char(rep_date,'MM/DD/RR') rep_date, comp_code, 'N' is_upload, T.REPL_ID, fst_ord_qty, fst_ord_val, sec_ord_qty, sec_ord_val, '0' WEEK1_QTY, '0' WEEK2_QTY, '0' WEEK3_QTY, '0' WEEK4_QTY, ROUND(tot_sales_qty,0) tot_sales_qty, fst_frt_nght_sales, rep_qty, rep_value, tot_ord_qty, avail_status, min_st_days, pack_status,t.salestaxper,t.addsurc, SALESTAXVAL, ADDSURCVAL,ADVTAXPER, ADVTAXVAL1, ADVTAXVAL2,SALESTAXVAL2, ADDSURCVAL2 from ODOS_TEST.replinishment T where (T.REP_DATE ='${curMonthDate}') ORDER BY 1`
  );

  return replinishmentData;
};

exports.syncReplinishment = async (db) => {
  const tableName = "Repl_upload";
  try {
    const checkReplinishment = await db.query(
      `select * from ${tableName} where IS_UPLOAD='N'`
    );
    if (checkReplinishment.length > 0) {
      const getReplinishmentData = await replinishmentQuery(db);
      const rows = postgres_db("ODOSTEST1.REPLINISHMENT").insert(
        getReplinishmentData.map((data) => ({
          DIST: data.DIST,
          DIST_NAME: data.dist_name,
          PRODUCT: data.product,
          SDISTCODE: data.sdistcode,
          PNAME: data.pname,
          SPRDCODE: data.sprdcode,
          DISCODE: data.discode,
          PACKSIZE: data.packsize,
          MSTRCARTON: data.mstrcarton,
          DISTPRICE: data.distprice,
          QTY: data.QTY,
          WEEK: data.week,
          CLOS_QTY: data.clos_qty,
          FORT_NIGHT_SALE: data.fort_night_sale,
          REP_DATE: data.rep_date,
          COMP_CODE: data.comp_code,
          IS_UPLOAD: data.is_upload,
          REPL_ID: data.REPL_ID,
          FST_ORD_QTY: data.fst_ord_qty,
          FST_ORD_VAL: data.fst_ord_val,
          SEC_ORD_QTY: data.sec_ord_qty,
          SEC_ORD_VAL: data.sec_ord_val,
          WEEK1_QTY: data.WEEK1_QTY,
          WEEK2_QTY: data.WEEK2_QTY,
          WEEK3_QTY: data.WEEK3_QTY,
          WEEK4_QTY: data.WEEK4_QTY,
          TOT_SALES_QTY: data.tot_sales_qty,
          FST_FRT_NGHT_SALES: data.fst_frt_nght_sales,
          REP_QTY: data.rep_qty,
          REP_VALUE: data.rep_value,
          TOT_ORD_QTY: data.tot_ord_qty,
          AVAIL_STATUS: data.avail_status,
          MIN_ST_DAYS: data.min_st_days,
          PACK_STATUS: data.pack_status,
          SALESTAXPER: data.salestaxper,
          SALESTAXVAL: data.SALESTAXVAL,
          ADDSURC: data.addsurc,
          ADDSURCVAL: data.ADDSURCVAL,
          ADVTAXPER: data.ADVTAXPER,
          ADVTAXVAL1: data.ADVTAXVAL1,
          ADVTAXVAL2: data.ADVTAXVAL2,
          SALESTAXVAL2: data.SALESTAXVAL2,
          ADDSURCVAL2: data.ADDSURCVAL2,
        }))
      );
      if (rows.length > 0) {
        db.query(`update ${tableName} set IS_UPLOAD='Y'`);
        return {
          status: "success",
          msg: "Replinishment has been successfully synced",
        };
      } else {
        throw { message: "Error inserting data in company" };
      }
    } else {
      return {
        status: "success",
        msg: "Replinishment has been successfully synced",
      };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};
