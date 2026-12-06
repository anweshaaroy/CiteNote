const express = require('express');
const {
  runResearch,
  listResearch,
  getResearchById,
  deleteResearch,
} = require('../controllers/researchController');

const router = express.Router();

router.post('/', runResearch);
router.get('/', listResearch);
router.get('/:id', getResearchById);
router.delete('/:id', deleteResearch);

module.exports = router;
