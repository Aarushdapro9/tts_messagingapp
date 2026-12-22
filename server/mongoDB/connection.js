import mongoose from 'mongoose';

const mongoDBConnect = async () => {
  try {
    if (!process.env.URL) throw new Error('MongoDB URL is not configured.');
    // Mongoose 9 uses the modern MongoDB driver defaults. The former
    // useNewUrlParser/useUnifiedTopology flags are no longer supported.
    await mongoose.connect(process.env.URL);
    console.log('MongoDB - Connected');
  } catch (error) {
    console.error('Error - MongoDB Connection ' + error.message);
    throw error;
  }
};
export default mongoDBConnect;
