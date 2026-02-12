const mongoose = require("mongoose");
const schema = mongoose.Schema;

// Define the review schema
const reviewSchema = new schema({
  reviewText: String,
  rating: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Define the listing schema with reviews as an array of reviewSchema objects
const listingschema = new schema({
  title: String,
  description: String,
  image: {
    url: String
  },
  location: String,
  state: String,
  country: String,
  deity: String,
  established: String,
  rating: Number,
  visitorsPerYear: String,
  nearestAirport: String,
  nearestRailwayStation: String,
  timings: String,
  entryFee: String,
  bestTimeToVisit: String,
  iframeEmbedCode: String,
  nearestTemples: [String],
  history: String,
  link: String,

  // NEW: Reviews field now an array of review objects
  reviews: [reviewSchema]  // Simply array of review objects
});

const Listing = mongoose.model("Listing", listingschema);
module.exports = Listing;
