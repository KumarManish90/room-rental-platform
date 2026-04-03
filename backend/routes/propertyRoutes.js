const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const auth = require('../middleware/auth');
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertiesByOwner,
} = require('../controllers/propertyController');
const { createReview } = require('../controllers/reviewController');

router.get('/', getAllProperties);
router.get('/my-properties', auth, getPropertiesByOwner);
router.get('/:id', getPropertyById);
router.post('/', auth, upload.array('images', 10), createProperty);
router.put('/:id', auth, updateProperty);
router.delete('/:id', auth, deleteProperty);
router.post('/:id/reviews', auth, createReview);

module.exports = router;