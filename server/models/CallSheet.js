import mongoose from 'mongoose';

const sceneSchema = new mongoose.Schema(
  {
    sceneNumber: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    pages: { type: String, default: '1', trim: true },
    estDuration: { type: String, default: '1h', trim: true },
  },
  { _id: true }
);

const scheduleItemSchema = new mongoose.Schema(
  {
    time: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const callSheetSchema = new mongoose.Schema(
  {
    productionTitle: {
      type: String,
      required: true,
      trim: true,
      default: 'Ahalya (Feature Film)',
    },
    shootDay: { type: Number, default: 1, min: 1 },
    totalDays: { type: Number, default: 1, min: 1 },
    date: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    generalCallTime: { type: String, required: true, trim: true },
    managerName: { type: String, default: 'Jesel', trim: true },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    scenes: { type: [sceneSchema], default: [] },
    schedule: { type: [scheduleItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('CallSheet', callSheetSchema);
