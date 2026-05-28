const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: true,
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    topic: { type: String, trim: true },
    classroomImage: {
      type: String, // uploaded image path
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'processed', 'confirmed', 'failed'],
      default: 'pending',
    },
    aiResult: {
      type: [
        {
          studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          studentName: String,
          seatArea: String,
          confidence: Number,
          present: Boolean,
        },
      ],
      default: [],
    },
    aiProcessedAt: { type: Date },
    confirmedAt: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
