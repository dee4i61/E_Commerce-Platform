const express = require('express');
const router = express.Router();
const { addQuery, getAllQueries, getQueriesByB2cUser, respondToQuery, getQueriesByDate, addB2bQuery , getAllB2bQueries, getQueriesByB2bUser } = require('../controllers/query.controller');
const isAuthenticated = require('../middleware/isAuthenticated')
const authMiddleware =  require('../middleware/authMiddleware')
const b2bAuthMiddleware =  require('../middleware/b2bauthMiddleware')

const upload = require('../middleware/multer'); 
const { checkPermissions } = require('../middleware/checkPermissions');

router.post('/add', authMiddleware, upload.array('images', 5), addQuery);
router.post('/add-b2b', b2bAuthMiddleware, upload.array('images', 5), addB2bQuery);
router.get('/all',isAuthenticated, getAllQueries)
router.get('/b2b-all',isAuthenticated,getAllB2bQueries)
router.get('/b2b-user', b2bAuthMiddleware, getQueriesByB2bUser)
router.get('/my-query',authMiddleware, getQueriesByB2cUser)
router.patch('/respond/:id', isAuthenticated, respondToQuery);
router.get('/queries',isAuthenticated, getQueriesByDate )

module.exports = router;