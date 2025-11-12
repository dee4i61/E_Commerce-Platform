const express = require('express');
const router = express.Router();
const { addRFQ, getAllRFQs,  b2buserAllRFQs, submitAllPendingRFQs, 
      // adminResponseRFQ
} = require('../controllers/rfq.controller'); 
const b2bauthMiddleware = require('../middleware/b2bauthMiddleware')

router.post('/add', b2bauthMiddleware , addRFQ);
router.get('/', getAllRFQs);
router.get('/b2b_user', b2bauthMiddleware ,b2buserAllRFQs)
router.put("/submit", b2bauthMiddleware, submitAllPendingRFQs);


module.exports = router;
