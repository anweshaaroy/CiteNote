const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    snippet: { type: String, default: '' },
    score: { type: Number, default: 0 },
  },
  { _id: false }
);

const researchSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, trim: true },
    reportMarkdown: { type: String, required: true },
    sources: { type: [sourceSchema], default: [] },
    searchDepth: {
      type: String,
      enum: ['basic', 'advanced'],
      default: 'basic',
    },
    durationMs: { type: Number, default: 0 },
    clientId: {
      type: String,
      default: null,
      trim: true,
      index: true,
    },
    isPublicDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

researchSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Research', researchSchema);
