const oracledb = require('oracledb');
const fetch = require('node-fetch');
// const db = require('../utils/orcale.db.utils');
const frappeConfig = require('../config/frappe.config');

const getPOrder = async (db) => {
    let result = await db.query('SELECT COMP_CODE from PORDER_MASTER where SO_GENERATE is NULL and SO_GEN_DATE is NULL and SO_PO is NULL')
    return result
}

exports.rejPOrders = async(db)=>{
    try {
        const pOrder = await getPOrder(db);
        const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.set_order_to_un_confirm`
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid=' + frappeConfig.sid
            },
            body: JSON.stringify({
                data: JSON.stringify(pOrder),
                doctype_name: 'tabPOrder Master'
            })
        })
        const get_data = await response.json()
        if (get_data.message == 'success') {
            return {status: 'success', msg: 'Proposed Order synced successfully'}
        } else {
            throw {message: get_data.message} 
        }
    } catch (error) {
        return {status: 'error', msg: error.message}
    }
}

// run();

  