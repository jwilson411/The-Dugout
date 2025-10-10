import { Schema, model } from 'mongoose';

const playerSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100
  },
  position: {
    type: String,
    trim: true
  },
  games: {
    type: Number,
    min: 0
  },
  atBats: {
    type: Number,
    min: 0
  },
  runs: {
    type: Number,
    min: 0
  },
  hits: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  doubles: {
    type: Number,
    min: 0
  },
  triples: {
    type: Number,
    min: 0
  },
  homeRuns: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  rbi: {
    type: Number,
    min: 0
  },
  walks: {
    type: Number,
    min: 0
  },
  strikeouts: {
    type: Number,
    min: 0
  },
  stolenBases: {
    type: Number,
    min: 0
  },
  caughtStealing: {
    type: Number,
    min: 0
  },
  battingAverage: {
    type: Number,
    required: true,
    min: 0.0,
    max: 1.0
  },
  onBasePercentage: {
    type: Number,
    min: 0.0,
    max: 1.0
  },
  sluggingPercentage: {
    type: Number,
    min: 0.0
  },
  onBasePlusSlugging: {
    type: Number,
    min: 0.0
  },
  llmDescription: {
    type: String,
    maxlength: 1000
  },
  llmGeneratedAt: {
    type: Date
  },
  externalId: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true
});

// Indexes for sorting performance
playerSchema.index({ name: 1 });
playerSchema.index({ hits: -1 });
playerSchema.index({ homeRuns: -1 });

const Player = model('Player', playerSchema);

export default Player;
