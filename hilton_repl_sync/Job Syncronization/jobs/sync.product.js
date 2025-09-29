// const db = require('../utils/orcale.db.utils');
var oracledb = require("oracledb");
const fetch = require("node-fetch");
const frappeConfig = require("../config/frappe.config");
const postgresDb = require("../utils/postgres.db.utils");

const getProducts = async (db) => {
  let results = await db.query("select * from PRODUCT where IS_UPLOAD='N'");
  return results;
};

const updateProduct = async (db, id, comp_code) => {
  const product = await db.model({
    table: "PRODUCT",
    id: ["code", "comp_code"],
    idType: oracledb.STRING,
  });

  const d = await product.query(
    "select * from Product where CODE=@code and COMP_CODE=@comp_code",
    { code: id, comp_code: comp_code }
  );

  var prod = d[0];
  prod.is_upload = "Y";

  return prod.save();
};

exports.products = async (db) => {
  try {
    const products = await getProducts(db);
    if (products.length <= 0) {
      return { status: "success", msg: "Products are already synced" };
    }

    const rows = await postgresDb("ODOSTEST1.PRODUCT")
      .insert(
        products.map((product) => ({
          NAME: product.name,
          CODE: product.code,
          DP: product.dp,
          PRINCIPAL: product.principal,
          TEAM: product.team,
          CATEGORY: product.category,
          PRODUCT_TYPE: product.product_type,
          TP: product.tp,
          OLDPRICE: product.oldprice,
          DISCONTINUED: product.discontinued,
          NEWFLAG: product.newflag,
          PRDSHORTNAME: product.prdshortname,
          PROD_CLS_CODE: product.prod_cls_code,
          COMMENTS: product.comments,
          UNIT: product.unit,
          MRP: product.mrp,
          SUB_PROD_CLS_CODE: product.sub_prod_cls_code,
          SPRDPACK: product.sprdpack,
          SPRDIL: product.sprdil,
          SPRDHV: product.sprdhv,
          SPRDCODE: product.sprdcode,
          RPRDHV: product.rprdhv,
          RPRDCODE: product.rprdcode,
          NON_PROMO: product.non_promo,
          NL2005: product.nl2005,
          RPRDPACK: product.rprdpack,
          RPRDIL: product.rprdil,
          COMP_CODE: product.comp_code,
          IS_UPLOAD: "Y",
          CLAIM_COMP_CODE: product.claim_comp_code,
          SALESTAXPER: product.salestaxper,
          ADDSURC: product.addsurc,
          ADV_TAX: product.adv_tax,
          ADVTAX_F: product.advtax_f,
          ADVTAX_NF: product.advtax_nf,
        }))
      )
      .returning("*");
    if (rows.length > 0) {
      let promiseError = "";
      await products
        .reduce(async (previousPromise, prod) => {
          await previousPromise;
          return updateProduct(db, prod.code, prod.comp_code);
        }, Promise.resolve())
        .catch((err) => {
          promiseError = err.message;
        });
      if (promiseError != "") {
        throw { message: promiseError };
      }
      return { status: "success", msg: "Products synced successfully" };
    } else {
      throw { message: "Error inserting data in Product" };
    }
  } catch (error) {
    return { status: "error", msg: error.message };
  }
};

// run();
