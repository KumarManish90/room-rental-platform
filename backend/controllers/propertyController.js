const Property = require('../models/Property');
const Review = require('../models/Review');

exports.getAllProperties = async (req, res) => {
  try {
    const { 
      location, 
      minPrice, 
      maxPrice, 
      type, 
      bedrooms,
      sort,
      page = 1,
      limit = 12 
    } = req.query;

    let filter = { isAvailable: true };

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (type) filter.type = type;
    if (bedrooms) filter.bedrooms = Number(bedrooms);

    let sortOption = {};
    if (sort === 'price-asc') sortOption.price = 1;
    if (sort === 'price-desc') sortOption.price = -1;
    if (sort === 'newest') sortOption.createdAt = -1;

    const skip = (page - 1) * limit;
    
    const properties = await Property.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit))
      .populate('ownerId', 'name email phone');

    const total = await Property.countDocuments(filter);

    res.json({
      success: true,
      data: properties,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('ownerId', 'name email phone avatar');
    
    if (!property) {
      return res.status(404).json({ 
        success: false, 
        message: 'Property not found' 
      });
    }

    const reviews = await Review.find({ propertyId: property._id })
      .populate('userId', 'name avatar')
      .sort('-createdAt');

    res.json({
      success: true,
      data: { ...property.toObject(), reviews },
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.createProperty = async (req, res) => {
  try {
    const propertyData = {
      ...req.body,
      ownerId: req.user.id,
      images: req.files ? req.files.map(file => file.path) : [],
      amenities: req.body.amenities ? req.body.amenities.split(',') : [],
    };

    const property = new Property(propertyData);
    await property.save();

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ 
        success: false, 
        message: 'Property not found' 
      });
    }

    if (property.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to update this property' 
      });
    }

    const updatedProperty = await Property.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: updatedProperty,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ 
        success: false, 
        message: 'Property not found' 
      });
    }

    if (property.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to delete this property' 
      });
    }

    await property.deleteOne();

    res.json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.getPropertiesByOwner = async (req, res) => {
  try {
    const properties = await Property.find({ ownerId: req.user.id });
    res.json({
      success: true,
      data: properties,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};