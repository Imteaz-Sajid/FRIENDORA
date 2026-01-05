// Group model removed during rollback. Keep a minimal placeholder schema to avoid require errors in older references.
const mongoose = require('mongoose');
const placeholderSchema = new mongoose.Schema({}, { strict: false });
module.exports = mongoose.model('Group', placeholderSchema);
