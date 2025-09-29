const oracledb = require('oracledb');
const fetch = require('node-fetch');
// const db = require('../utils/orcale.db.utils');
const frappeConfig = require('../config/frappe.config');

const getPOrder = async (db) => {
    //let result = await db.query('SELECT SORDER_MASTER.TRN_NO as SOM_TRN_NO, SORDER_DETAIL.* FROM SORDER_MASTER INNER JOIN SORDER_DETAIL ON SORDER_MASTER.TRN_NO=SORDER_DETAIL.TRN_NO WHERE SORDER_MASTER.SO_GENERATE IS NULL AND SORDER_MASTER.SO_GEN_DATE IS NULL AND SORDER_MASTER.SO_PO IS NULL')
    let result = await db.query("SELECT SORDER_MASTER.so_gen_date ,SORDER_MASTER.so_po  ,SORDER_MASTER.claim_order_no FROM SORDER_MASTER  WHERE SORDER_MASTER.confirm_wh = 'Y' and is_download2 IS NULL")
    return result
}
const updateOrder= async(db,claim)=>{
    let result = await  db.query("update SORDER_MASTER set is_download2='Y' where claim_order_no='" + claim + "'" )
    return result
}
exports.rejClaimOrders = async(db)=>{
    try {
        const pOrder = await getPOrder(db);
        const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.set_claim_order_to_un_confirm`
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid=' + frappeConfig.sid
            },
            body: JSON.stringify({
                data: JSON.stringify(pOrder)
            })
        })

        const get_data = await response.json()
        if (get_data.message == 'success') {
            pOrder.forEach(element => {
                updateOrder(db,element.claim_order_no);
              });
            return {status: 'success', msg: 'Rejected Claim Order synced successfully' }
        } else {
            throw {message: get_data.message + ' ' + pOrder.length + ' ' +  pOrder[0]['so_gen_date'] + ' ' + pOrder[0]['so_generate'] + pOrder[6]['claim_order_no'] + ' ' + pOrder[6]['rej_claim_qty'] + ' ' + pOrder[6]['rej_claim_value'] + ' ' + pOrder[6]['act_batchno'] + ' ' + pOrder[6]['act_expirydate'] + ' ' + pOrder[6]['claim_detail_no'] + ' ' + pOrder[6]['app_claim_qty'] + ' ' + pOrder[6]['app_claim_value'] + ' '}
        }
    } catch (error) {
        return {status: 'error', msg: error.message}
    }
}

// run();

  