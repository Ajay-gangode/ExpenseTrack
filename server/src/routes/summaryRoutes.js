const express = require('express');
const { getSummary } = require('../controllers/transactionController');
const requireDb = require('../middleware/requireDb');

const router = express.Router();

router.get('/', requireDb, getSummary);

module.exports = router;
