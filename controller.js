// File: controllers/companyController.js
const Detail = require('../models/Detail');

// Fetch unverified companies
const getUnverifiedCompanies = async (req, res) => {
  try {
    const unverifiedCompanies = await Detail.find({ verified: false });
    res.status(200).json(unverifiedCompanies);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching unverified companies' });
  }
};

// Verify a company
const verifyCompany = async (req, res) => {
  const { id } = req.params;
  try {
    const company = await Detail.findByIdAndUpdate(id, { verified: true }, { new: true });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.status(200).json({ message: 'Company verified successfully', company });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying company' });
  }
};

module.exports = { getUnverifiedCompanies, verifyCompany };
