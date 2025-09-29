const mongoose = require('mongoose');

const ApiLogSchema = mongoose.Schema({
    description: {type: String, required: true},
    source: {type: String, required: true},
    status: {type: String, required: true},
    user: {type: String, required: true},
    steps: [
        { 
            api: {type: String, required: true},
            status: {type: String, required: true},
            description: {type: String, required: true}
        }
    ],
}, {
    timestamps: true
});

module.exports = mongoose.model('ApiLog', ApiLogSchema);