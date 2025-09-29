var oracledb = require('oracledb');
const fetch = require('node-fetch');
const frappeConfig = require('../config/frappe.config');

const updateDistributorUsers = async (db,id, user_pass) =>{
    const distributor = await db.model({table: 'DIST_USER_SETUP', id: 'user_id', idType: oracledb.STRING});
    
    const d = await distributor.query('select * from DIST_USER_SETUP where USER_ID=@id', {id:id})
    
    var dist = d[0];
    dist.user_pass = user_pass;
    return dist.save()

}


exports.distrbutorUsers = async(db)=>{
    try {
        const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.get_dist_user_setup`
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid='+frappeConfig.sid
            }
        })
        const get_data = await response.json()
        let promiseError = ''
        await get_data.message.reduce( async (previousPromise, dist) => {
            await previousPromise;
            return updateDistributorUsers(db, dist.user_id, dist.user_pass)
        }, Promise.resolve()).catch( err => {
            promiseError = err.message
        });
        if (promiseError != '') {
            throw {message: promiseError}
        }
        const data = {
            'data': JSON.stringify(get_data.message)
        }
        const updateResponse = await fetch(`${frappeConfig.url}/api/method/hilton_repl.general_functions.update_dist_user_setup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid='+frappeConfig.sid
            }, 
            body: JSON.stringify(data)
        })
        const get_upd_data = await updateResponse.json()
        if(get_upd_data.message == 'success') {
            return {status: 'success', msg: 'Distributor Users synced successfully.'}
        } else {
            throw {message: get_upd_data.message}
        }
    } catch (error) {
        return {status: 'error', msg: error.message}
    }
}

// run();
  