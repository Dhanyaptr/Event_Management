const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 8080; // Backend server port

// MongoDB connection
mongoose
  .connect("mongodb://localhost:27017/Eventmanagement", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Middleware for parsing JSON requests

// Booking schema and model
const bookingSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true },
});

const Booking = mongoose.model("Booking", bookingSchema);

// Routes for handling bookings
app.post("/book", async (req, res) => {
  const { date } = req.body;
  try {
    const existingBooking = await Booking.findOne({ date });
    if (existingBooking) {
      return res.status(400).json({ message: "Date is already booked" });
    }

    const booking = new Booking({ date });
    await booking.save();
    res.status(201).json({ message: "Date booked successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
});

app.get("/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
