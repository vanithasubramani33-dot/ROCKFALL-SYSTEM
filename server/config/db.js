// config/db.js
// -----------------------------------------------------------------------
// Handles the connection to MongoDB using Mongoose.
// Called once when the server starts (see app.js).
// -----------------------------------------------------------------------

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process with failure if DB connection fails — the app cannot run without it.
    process.exit(1);
  }
};

module.exports = connectDB;