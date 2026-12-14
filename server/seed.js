import dotenv from 'dotenv';
import mongoose from 'mongoose';
import CallSheet from './models/CallSheet.js';
import CastCrew from './models/CastCrew.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('Error: MONGO_URI is missing in server/.env');
  process.exit(1);
}

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await CallSheet.deleteMany({});
    await CastCrew.deleteMany({});

    // Create initial CallSheet
    const callSheet = await CallSheet.create({
      productionTitle: 'Ahalya (Feature Film)',
      shootDay: 12,
      totalDays: 28,
      date: 'Fri, 13 Dec 2026',
      location: 'Hill View Studios',
      generalCallTime: '06:30 AM',
      managerName: 'Darsan P',
      scenes: [
        {
          sceneNumber: '23',
          description: 'Int. House – Living Room',
          time: '08:00 AM',
          pages: '3',
          estDuration: '2h 30m',
        },
        {
          sceneNumber: '24',
          description: 'Ext. Road – Day',
          time: '11:00 AM',
          pages: '2',
          estDuration: '2h',
        },
        {
          sceneNumber: '25',
          description: 'Ext. Bus Stop',
          time: '02:00 PM',
          pages: '1',
          estDuration: '1h',
        },
        {
          sceneNumber: '26',
          description: 'Int. Office – Night',
          time: '04:00 PM',
          pages: '4',
          estDuration: '2h 30m',
        },
      ],
      schedule: [
        { time: '06:30 AM', title: 'Makeup & Hair', subtitle: '' },
        { time: '07:00 AM', title: 'Report to Set', subtitle: '' },
        {
          time: '08:00 AM',
          title: 'Scene 23',
          subtitle: '(Int. House – Living Room)',
        },
        {
          time: '11:00 AM',
          title: 'Scene 24',
          subtitle: '(Ext. Road – Day)',
        },
        { time: '01:00 PM', title: 'Lunch Break', subtitle: '' },
        { time: '02:00 PM', title: 'Next Setup / Rehearsal', subtitle: '' },
      ],
    });

    // Create initial Cast & Crew linked to this CallSheet
    await CastCrew.insertMany([
      {
        name: 'Arjun Ravi',
        type: 'cast',
        role: 'Rahul',
        department: 'Cast',
        callTime: '07:00 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Meera Rajan',
        type: 'cast',
        role: 'Ananya',
        department: 'Cast',
        callTime: '07:00 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Vishnu Prasad',
        type: 'cast',
        role: 'Vikram',
        department: 'Cast',
        callTime: '08:00 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Sreya Thomas',
        type: 'cast',
        role: 'Nila',
        department: 'Cast',
        callTime: '07:30 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Adithya Kumar',
        type: 'cast',
        role: 'Aravind',
        department: 'Cast',
        callTime: '08:30 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Karthik Nair',
        type: 'crew',
        role: 'Director of Photography',
        department: 'Camera',
        callTime: '06:30 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Divya Menon',
        type: 'crew',
        role: '1st Assistant Director',
        department: 'Direction',
        callTime: '06:15 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Suresh Babu',
        type: 'crew',
        role: 'Gaffer',
        department: 'Lighting',
        callTime: '06:30 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
      {
        name: 'Neha Kulkarni',
        type: 'crew',
        role: 'Sound Recordist',
        department: 'Sound',
        callTime: '07:00 AM',
        status: 'Confirmed',
        callSheetId: callSheet._id,
      },
    ]);

    console.log('Seeded 1 CallSheet and 9 Cast & Crew members.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seedData();
