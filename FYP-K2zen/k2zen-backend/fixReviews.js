const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB Connected...'))
  .catch(err => console.log('MongoDB Connection Error:', err));

const Review = require('./src/models/Review');

const fixReviews = async () => {
  try {
    const reviews = await Review.find({});
    let count = 0;
    
    for (const review of reviews) {
      if (!review.onModel && review.reviewType) {
        review.onModel = review.reviewType.charAt(0).toUpperCase() + review.reviewType.slice(1);
        await review.save();
        count++;
      }
    }
    
    console.log(`Successfully fixed ${count} reviews!`);
    process.exit(0);
  } catch (error) {
    console.error('Error fixing reviews:', error);
    process.exit(1);
  }
};

fixReviews();
