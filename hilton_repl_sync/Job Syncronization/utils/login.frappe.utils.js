const fetch = require('node-fetch')
const frappeConfig = require('../config/frappe.config')

exports.login = async () => {
    try {
        const login_data = {
            'usr': frappeConfig.user,
            'pwd': frappeConfig.pass
        }
        const response = await fetch(`${frappeConfig.url}/api/method/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(login_data)
        })
        // console.log(frappeConfig.url)
        // console.log(await response.headers.get('set-cookie').split(';')[0].split('=')[1])
        frappeConfig.sid = await response.headers.get('set-cookie').split(';')[0].split('=')[1]
        return {status: 'success', msg: 'Login successfully'}
    } catch (error) {
        return {status: 'error', msg: error.message}
    }
}

// login()
