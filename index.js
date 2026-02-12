const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./init/models/listing.js");
const methodOverride = require("method-override");
const engine = require("ejs-mate");
const path = require("path");

const port = 8070;


main()
  .then(() => {
    console.log("MongoDB connection successful");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wandelus");
}

// App configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", engine);
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

// Home route with featured temples
app.get("/", async (req, res) => {
  try {
    const alllist = await Listing.find({}).limit(5); // show 5 featured temples
    res.render("listings", { alllist });
  } catch (err) {
    console.error("Error fetching featured listings:", err);
    res.status(500).send("Server Error");
  }
});
app.get('/listings', async (req, res) => {
  const query = req.query.q || '';
  const regex = new RegExp(query, 'i'); // case-insensitive

  const alllist = await Listing.find({
    $or: [
      { title: regex },
      { location: regex },
      { country: regex }
    ]
  });

  res.render("alltemp", { alllist, query });
});

// // All temples route
// app.get("/listings", async (req, res) => {
//   try {
//     const alllist = await Listing.find({});
//     res.render("alltemp", { alllist });
//   } catch (err) {
//     console.error("Error fetching listings:", err);
//     res.status(500).send("Server Error");
//   }
// });
// Submit a review
app.post("/listings/:id/reviews", async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewText, rating } = req.body;

    const listing = await Listing.findById(id);
    if (!listing) return res.status(404).send("Listing not found");

    // Ensure `reviews` field exists on the schema
    listing.reviews = listing.reviews || [];
    listing.reviews.push({ reviewText, rating });
    await listing.save();

    res.redirect(`/listings/${id}`);
  } catch (err) {
    console.error("Error posting review:", err);
    res.status(500).send("Internal Server Error");
  }
});

// New listing form
app.get("/listings/new", (req, res) => {
  res.render("new.ejs");
});

// Create new listing
app.post("/listings", async (req, res) => {
  const dta = new Listing(req.body.listing);
  await dta.save();
  res.redirect("/listings");
});

// Show single listing
app.get("/listings/:id", async (req, res) => {
  let { id } = req.params;
  const data = await Listing.findById(id);
let nearestTempleObjects = [];

if (data && data.nearestTemples?.length) {
  nearestTempleObjects = await Listing.find({
    title: { $in: data.nearestTemples }
  });
}
res.render("show", { data, nearestTempleObjects });

  
});
app.get("/plan",(req, res) => {
  res.render("plan.ejs");
});

// Edit form
app.get("/listings/:id/edit", async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("edit.ejs", { listing });
});

// Update listing
app.put("/listings/:id", async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect("/listings");
});

// Delete listing
app.delete("/listings/:id", async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect("/listings");
});

// Dummy route for testing
app.get("/testtlisting", async (req, res) => {
  let sample = new Listing({
    title: "my new villa",
    description: "by the beach",
    price: 1200,
    location: "calangute,Goa",
    country: "India",
  });
  await sample.save();
  console.log("Sample saved");
  res.send("Success");
});

// Start server
app.listen(port, () => {
  console.log("Server is running on port", port);
});