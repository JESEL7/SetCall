import mongoose from 'mongoose';

const castCrewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    initials: { type: String, trim: true, uppercase: true },
    type: {
      type: String,
      enum: ['cast', 'crew'],
      required: true,
    },
    role: { type: String, required: true, trim: true }, // Character name for cast, job title for crew
    department: { type: String, default: 'Cast', trim: true },
    callTime: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Confirmed', 'Pending', 'On Set'],
      default: 'Confirmed',
    },
    callSheetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CallSheet',
      required: false,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
  },
  { timestamps: true }
);

// Auto-generate initials from name if not explicitly provided
castCrewSchema.pre('save', function () {
  if (!this.initials && this.name) {
    const parts = this.name.trim().split(/\s+/);
    this.initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : parts[0].slice(0, 2).toUpperCase();
  }
});

export default mongoose.model('CastCrew', castCrewSchema);
