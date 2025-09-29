const oracledb = require('oracledb');
const fetch = require('node-fetch');
// const db = require('../utils/orcale.db.ustils');
const frappeConfig = require('../config/frappe.config');
const { get } = require('mongoose');

const savePOrder = async(action, data, db)=>{
    console.log(data.name)

    var pOrder = await db.model({table: 'PORDER_MASTER', id: ['COMP_CODE','DIST','YEAR','MON','SEQ_ID'], idType: oracledb.STRING});
    var pOrderDetail = await db.model({table: 'PORDER_DETAIL', id: ['COMP_CODE','DIST','YEAR','MON','SEQ_ID'], idType: oracledb.STRING});
    var pOrderPayment = await db.model({table: 'PORDER_PAYMENT', id: ['COMP_CODE','DIST','YEAR','MON','SEQ_ID','PAY_ID'], idType: oracledb.STRING});
    
    
    if(action == 'add'){
        var pOrd = pOrder({})
    }else{
        const d = await pOrder.query(
            'select * from PORDER_MASTER where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id', 
            {
                code: data.comp_code,
                dist: data.dist,
                year: data.year,
                mon: data.mon,
                seq_id: data.seq_id
            }
        )
        var pOrd = d[0];
    }
        
    pOrd.comp_code = data.comp_code
    pOrd.dist = data.modified_by
    //pOrd.year = data.year
    pOrd.year = '22'
    pOrd.mon = data.mon
    pOrd.seq_id = data.seq_id
    pOrd.trn_date = new Date(data.trn_date)
    pOrd.remarks = data.remarks ? data.remarks.slice(0,99) : data.remarks
    pOrd.post = data.post
    pOrd.is_download = 'Y'
    pOrd.is_credit = data.is_credit
    pOrd.created_by = data.owner
    pOrd.created_date = new Date(data.creation)
    pOrd.modified_by = data.modified_by
    pOrd.modified_date = new Date(data.modified)
    pOrd.so_gen_date =''
    pOrd.so_generate = 'Y'
    pOrd.so_po = ''
    pOrd.docno = data.name

    pOrd.items = []

    data.porder_details.forEach( async pOrdd => {

        if(action == 'add'){
            var pod = pOrderDetail({});
        }else{
            const p = pOrderDetail.query(
                'select * from PORDER_DETAIL where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id', 
                {
                    code: pOrdd.comp_code,
                    dist: pOrdd.dist,
                    year: pOrdd.year,
                    mon: pOrdd.mon,
                    seq_id: pOrdd.seq_id
                }
            )
            var pod = p[0]
        }
            
        pod.comp_code = pOrdd.comp_code
        pod.dist = pOrdd.modified_by
        pod.year = pOrdd.year
        // pod.year = '20'
        pod.mon = pOrdd.mon
        pod.seq_id = pOrdd.seq_id
        pod.product = pOrdd.product ? pOrdd.product.slice(0,149) : pOrdd.product
        pod.ord_qty = pOrdd.ord_qty.toFixed(2)
        pod.mstr_crtn = pOrdd.mstr_crtn ? pOrdd.mstr_crtn.slice(0,9) : pOrdd.mstr_crtn
        pod.pack_size = pOrdd.pack_size ? pOrdd.pack_size.slice(0,9) : pOrdd.pack_size
        pod.rate = pOrdd.rate
        pod.value = pOrdd.value
        pod.dsit_ordr_value = pOrdd.dsit_ordr_value
        pod.dist_ordr_qty = pOrdd.dist_ordr_qty.toFixed(2)
        pod.tot_qty = pOrdd.dist_ordr_qty.toFixed(2)
        pod.tot_value = pOrdd.tot_value
        pod.created_by = pOrdd.owner ? pOrdd.owner.slice(0,39) : pOrdd.owner
        pod.created_date = new Date(pOrdd.creation)
        pod.modified_by = pOrdd.modified_by
        pod.modified_date = new Date(pOrdd.modified)
        pod.avail_status = pOrdd.avail_status
        pod.pack_status = pOrdd.pack_status
        pod.salestaxper = pOrdd.salestaxper
        pod.addsurc = pOrdd.addsurc
        pod.adv_tax_per = pOrdd.adv_tax_per
        pod.adv_tax_amount = pOrdd.adv_tax

        pOrd.items.push(pod)
    })

    data.proposed_order_payment.forEach(async pop => {
        if (action == 'add') {
            var pordp = pOrderPayment({});
        } else {
            const po = pOrderPayment.query(
                'select * from PORDER_PAYMENT where COMP_CODE=@code and DIST=@dist and YEAR=@year and MON=@mon and SEQ_ID=@seq_id and PAY_ID=@pay_id', 
                {
                    code: pop.comp_code,
                    dist: pop.dist,
                    year: pop.year,
                    mon: pop.mon,
                    seq_id: pop.seq_id,
                    pay_id: pop.payment_mode
                }
            )
            var pordp = po[0]
        }
        pordp.comp_code = pop.comp_code
        pordp.dist = pop.modified_by
        pordp.year = '22'
        pordp.mon = pop.mon
        pordp.seq_id = pop.seq_id
        pordp.pay_id = pop.payment_mode
        pordp.pay_no = pop.reference
        pordp.pay_amt = pop.amount
        pordp.created_by = pop.owner
        pordp.created_date = new Date(pop.creation)
        pordp.modified_by = pop.modified_by
        pordp.modified_date = new Date(pop.modified)

        pOrd.items.push(pordp)
        
    })

   return pOrd.save()

}

exports.pOrders = async(db)=>{
    try {
        const url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.get_porders`
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid=' + frappeConfig.sid
            }
        })
        const get_data = await response.json()

        let promiseError = ''
        let  tempdata
        await get_data.message.reduce( async (previousPromise, data) => {
            tempdata = data
            let action = 'add'
            if (data.is_created != 'No') {
                action = 'update'
            }        
            await previousPromise;
            return savePOrder(action, data, db);
        }, Promise.resolve()).catch( err => {
            promiseError = err.message + tempdata.modified_by 
        });
        if (promiseError != '') {
            throw {message: promiseError}
        }

        const send_url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.update_porders`
    
        const data = {
            data: JSON.stringify(get_data.message)
        }
    
        const send_data = await fetch(send_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'cookie': 'sid=' + frappeConfig.sid
            },
            body: JSON.stringify(data)
        }) 
    
        const get_status = await send_data.json()
    
        if (get_status.message == 'success') {
            return {status: 'success', msg: 'Proposed Order synced successfully'}
        } else {
            throw {message: get_status.message}
        }
    } catch (error) {
        return {status: 'error', msg: error.message}
    }
}

// pOrders();

  