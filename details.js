// File: models/Detail.js
const mongoose = require('mongoose');

const detailSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  address: { type: String, required: true },
  startingPrice: { type: String, required: true },
  contact: { type: String, required: true },
  servicesProvided: { type: String, required: true },
  verified: { type: Boolean, default: false },  // Verified flag
});

const Detail = mongoose.model('Detail', detailSchema);

module.exports = Detail;
