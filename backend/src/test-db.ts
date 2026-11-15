import dotenv from 'dotenv';
dotenv.config();
import connectDB from './config/db';

const runTest = async () => {
  console.log('🔍 Testing MongoDB connection with current configuration...');
  console.log(`📡 URI: ${process.env.MONGODB_URI}`);
  await connectDB();
  console.log('🎉 SUCCESS: MongoDB connection is active and ready to handle queries!');
  process.exit(0);
};

runTest();
