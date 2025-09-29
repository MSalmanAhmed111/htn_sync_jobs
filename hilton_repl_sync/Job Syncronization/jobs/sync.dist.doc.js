const fs = require('fs').promises;
const fetch = require('node-fetch');
const frappeConfig = require('./../config/frappe.config')
const distConfig = require('./../config/dist.doc.config')

const syncFile = async (file, folderName) => {
    const getBase64 = await fs.readFile(distConfig.getFilePath + file, {encoding: 'base64'})
    const send_url = `${frappeConfig.url}/api/method/hilton_repl.general_functions.save_dd`
    const data = {
        file_name: file,
        file_data: getBase64
    }
    const response = await fetch(send_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'cookie': 'sid=' + frappeConfig.sid
        },
        body: JSON.stringify(data)
    })
    const result = await response.json()
    if (result.message == 'success') {
        const getFile = await fs.readFile(distConfig.getFilePath + file)
        await fs.writeFile(distConfig.saveFilePath + folderName + '/' + file ,getFile)
        await fs.unlink(distConfig.getFilePath + file)
        
    } else {
        throw {message: result.message}
    }
}

// Sync Replinishment
exports.distDocs = async () => {
    try {
        const readDir = await fs.readdir(distConfig.getFilePath)
        let folderName = ''
        if (readDir.length > 0) {
            let getToday = new Date();
            folderName = (getToday.toISOString().split('.')[0]).replace(/:/g,'-')
            await fs.mkdir(distConfig.saveFilePath + folderName)
        }
    
        let promiseError = ''
        await readDir.reduce(async (previouPromise,file) => {
            await previouPromise;
    
            return syncFile(file, folderName);
        }, Promise.resolve()).catch( err => {
            promiseError = err.message
        });
        if (promiseError != '') {
            throw {message: promiseError}
        }

        return {status: 'success', msg: 'Distributor Documents synced successfully'}
    } catch (error) {
        return {status: 'error', msg: error.message}
    }

};

