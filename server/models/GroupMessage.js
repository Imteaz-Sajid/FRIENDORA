// GroupMessage model removed during rollback. Placeholder to avoid require errors.
const mongoose = require('mongoose');
const placeholderSchema = new mongoose.Schema({}, { strict: false });
module.exports = mongoose.model('GroupMessage', placeholderSchema);
