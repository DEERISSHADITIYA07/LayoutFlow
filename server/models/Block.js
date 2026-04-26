const mongoose = require('mongoose');

const blockSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Inverter', 'Current Mirror', 'Diff Pair', 'Bandgap', 'OTA'],
    required: true 
  },
  description: { type: String, default: '' },
  estimatedArea: { type: String, default: '' },
  technologyNode: {
    type: String,
    enum: ['28nm', '65nm', '90nm', '180nm', '350nm'],
    required: true
  },
  complexity: {
    type: String,
    enum: ['Simple', 'Medium', 'Complex', 'Critical'],
    required: true
  },
  baseHours: { type: Number, default: 8 },
  estimatedHours: { type: Number, default: 8 },
  actualHours: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'],
    default: 'Not Started'
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionComment: { type: String, default: '' },
  history: [{
    from: String,
    to: String,
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    comment: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Block', blockSchema);