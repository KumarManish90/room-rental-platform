const Review = require('../models/Review');
const Property = require('../models/Property');

exports.createReview = async (req, res) => {
  try {
    const { propertyId, rating, comment } = req.body;
    
    const review = new Review({
      userId: req.user.id,
      propertyId,
      rating,
      comment,
    });

    await review.save();

    // Update property ratings
    const reviews = await Review.find({ propertyId });
    const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    await Property.findByIdAndUpdate(propertyId, {
      'ratings.average': average,
      'ratings.count': reviews.length,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};