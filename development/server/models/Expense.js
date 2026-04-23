import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  type: {
    type: String,
    required: [true, 'Expense type is required'],
    enum: {
      values: ['seeds', 'fertilizer', 'pesticides', 'labor', 'machinery', 'fuel', 'irrigation', 'transport', 'storage', 'marketing', 'other'],
      message: 'Please select a valid expense type'
    }
  },
  category: {
    type: String,
    enum: ['input', 'operational', 'maintenance', 'marketing', 'other'],
    default: 'operational'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    enum: ['INR', 'USD', 'EUR', 'GBP']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  field: {
    type: String,
    required: [true, 'Field name is required'],
    trim: true,
    maxlength: [100, 'Field name cannot exceed 100 characters']
  },
  crop: {
    type: String,
    required: [true, 'Crop name is required'],
    trim: true,
    maxlength: [100, 'Crop name cannot exceed 100 characters']
  },
  season: {
    type: String,
    required: [true, 'Season is required'],
    enum: {
      values: ['kharif', 'rabi', 'zaid', 'annual'],
      message: 'Please select a valid season'
    }
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  quantity: {
    type: Number,
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    enum: ['kg', 'liters', 'pieces', 'bags', 'acres', 'hours', 'days', 'other'],
    default: 'other'
  },
  unitPrice: {
    type: Number,
    min: [0, 'Unit price cannot be negative']
  },
  supplier: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Supplier name cannot exceed 100 characters']
    },
    contact: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid contact number']
    }
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'bank_transfer', 'cheque', 'credit_card', 'upi', 'other'],
    default: 'cash'
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
    required: function() { return this.isRecurring; }
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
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
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, type: 1 });
expenseSchema.index({ user: 1, field: 1 });
expenseSchema.index({ user: 1, crop: 1 });
expenseSchema.index({ user: 1, season: 1 });
expenseSchema.index({ user: 1, category: 1 });

// Virtual for total cost calculation
expenseSchema.virtual('totalCost').get(function() {
  if (this.quantity && this.unitPrice) {
    return this.quantity * this.unitPrice;
  }
  return this.amount;
});

// Virtual for formatted date
expenseSchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
});

// Pre-save middleware to ensure amount is set
expenseSchema.pre('save', function(next) {
  if (this.quantity && this.unitPrice && !this.amount) {
    this.amount = this.quantity * this.unitPrice;
  }
  next();
});

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;
