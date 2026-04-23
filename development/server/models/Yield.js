import mongoose from 'mongoose';

const yieldSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  crop: {
    type: String,
    required: [true, 'Crop name is required'],
    trim: true,
    maxlength: [100, 'Crop name cannot exceed 100 characters']
  },
  variety: {
    type: String,
    trim: true,
    maxlength: [100, 'Variety cannot exceed 100 characters']
  },
  field: {
    type: String,
    required: [true, 'Field name is required'],
    trim: true,
    maxlength: [100, 'Field name cannot exceed 100 characters']
  },
  season: {
    type: String,
    required: [true, 'Season is required'],
    enum: {
      values: ['kharif', 'rabi', 'zaid', 'annual'],
      message: 'Please select a valid season'
    }
  },
  plantingDate: {
    type: Date,
    required: [true, 'Planting date is required']
  },
  harvestDate: {
    type: Date,
    required: [true, 'Harvest date is required'],
    validate: {
      validator: function(value) {
        return value >= this.plantingDate;
      },
      message: 'Harvest date must be after planting date'
    }
  },
  area: {
    type: Number,
    required: [true, 'Area is required'],
    min: [0, 'Area cannot be negative']
  },
  areaUnit: {
    type: String,
    enum: ['acres', 'hectares', 'sq meters', 'bigha', 'kanal'],
    default: 'acres'
  },
  amount: {
    type: Number,
    required: [true, 'Yield amount is required'],
    min: [0, 'Yield amount cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: {
      values: ['kg', 'quintal', 'ton', 'liters', 'pieces', 'bags'],
      message: 'Please select a valid unit'
    }
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Price per unit is required'],
    min: [0, 'Price per unit cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    enum: ['INR', 'USD', 'EUR', 'GBP']
  },
  totalValue: {
    type: Number,
    min: [0, 'Total value cannot be negative']
  },
  quality: {
    type: String,
    enum: ['premium', 'grade_a', 'grade_b', 'grade_c', 'reject'],
    default: 'grade_a'
  },
  moisture: {
    type: Number,
    min: [0, 'Moisture cannot be negative'],
    max: [100, 'Moisture cannot exceed 100%']
  },
  buyer: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Buyer name cannot exceed 100 characters']
    },
    contact: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid contact number']
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters']
    }
  },
  market: {
    type: String,
    trim: true,
    maxlength: [100, 'Market name cannot exceed 100 characters']
  },
  transportation: {
    cost: {
      type: Number,
      min: [0, 'Transportation cost cannot be negative']
    },
    method: {
      type: String,
      enum: ['truck', 'tractor', 'bullock_cart', 'manual', 'other'],
      default: 'truck'
    }
  },
  storage: {
    type: String,
    trim: true,
    maxlength: [200, 'Storage details cannot exceed 200 characters']
  },
  weather: {
    conditions: {
      type: String,
      enum: ['sunny', 'cloudy', 'rainy', 'stormy', 'other'],
      default: 'sunny'
    },
    temperature: Number,
    humidity: {
      type: Number,
      min: [0, 'Humidity cannot be negative'],
      max: [100, 'Humidity cannot exceed 100%']
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  attachments: [{
    filename: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  yieldPerArea: {
    type: Number,
    min: [0, 'Yield per area cannot be negative']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
yieldSchema.index({ user: 1, harvestDate: -1 });
yieldSchema.index({ user: 1, crop: 1 });
yieldSchema.index({ user: 1, field: 1 });
yieldSchema.index({ user: 1, season: 1 });
yieldSchema.index({ user: 1, quality: 1 });

// Virtual for total value calculation
yieldSchema.virtual('calculatedTotalValue').get(function() {
  return this.amount * this.pricePerUnit;
});

// Virtual for yield per area calculation
yieldSchema.virtual('calculatedYieldPerArea').get(function() {
  if (this.area && this.amount) {
    return this.amount / this.area;
  }
  return 0;
});

// Virtual for formatted dates
yieldSchema.virtual('formattedPlantingDate').get(function() {
  return this.plantingDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
});

yieldSchema.virtual('formattedHarvestDate').get(function() {
  return this.harvestDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
});

// Pre-save middleware to calculate derived fields
yieldSchema.pre('save', function(next) {
  // Calculate total value
  if (this.amount && this.pricePerUnit) {
    this.totalValue = this.amount * this.pricePerUnit;
  }

  // Calculate yield per area
  if (this.area && this.amount) {
    this.yieldPerArea = this.amount / this.area;
  }

  next();
});

const Yield = mongoose.model('Yield', yieldSchema);

export default Yield;
