const express = require('express');
const controller = require('../controllers/transactionController');
const { validate, validateObjectId } = require('../middleware/validate');
const requireDb = require('../middleware/requireDb');
const { transactionSchema, listQuerySchema } = require('../validators/transactionValidator');

const router = express.Router();

// Order matters: validate input first (400), then make sure the DB is up (503), then run the controller.
router.get('/', validate(listQuerySchema, 'query'), requireDb, controller.listTransactions);
router.post('/', validate(transactionSchema, 'body'), requireDb, controller.createTransaction);

router.get('/:id', validateObjectId, requireDb, controller.getTransaction);
router.put('/:id', validateObjectId, validate(transactionSchema, 'body'), requireDb, controller.updateTransaction);
router.delete('/:id', validateObjectId, requireDb, controller.deleteTransaction);

module.exports = router;
