import mongoose from 'mongoose';

const trackedFlightSchema = new mongoose.Schema(
  {
    flightNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    airline: {
      type: String,
      required: true,
      trim: true,
    },
    originIata: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    destinationIata: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'En Route', 'Delayed', 'Landed', 'Cancelled'],
      default: 'Scheduled',
    },
    aircraft: {
      type: String,
      trim: true,
      default: 'Unknown',
    },
    departureTime: {
      type: String,
      trim: true,
      default: '',
    },
    arrivalTime: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      enum: ['live', 'sample'],
      default: 'sample',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const TrackedFlight = mongoose.model('TrackedFlight', trackedFlightSchema);

export default TrackedFlight;
