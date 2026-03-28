const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Drop stale unique indexes on 'name' field that were created when schema had unique:true
    // This prevents false 'already exists' errors after the schema was changed
    const dropIdx = async (collName, indexName) => {
      try {
        await conn.connection.collection(collName).dropIndex(indexName);
        console.log(`Dropped stale index ${indexName} on ${collName}`);
      } catch (e) {
        // Index doesn't exist or already dropped — that's fine
      }
    };
    await dropIdx('categories', 'name_1');
    await dropIdx('categories', 'slug_1');
    await dropIdx('destinations', 'name_1');
    await dropIdx('destinations', 'slug_1');

  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;