const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    tripType: { type: String, enum: ["one-way", "round-trip"], required: true },
    from: { type: String, required: true, trim: true, uppercase: true },
    to: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      validate: {
        validator(value) {
          return value !== this.from;
        },
        message: "Departure and destination must be different.",
      },
    },
    departDate: { type: Date, required: true },
    returnDate: {
      type: Date,
      required() {
        return this.tripType === "round-trip";
      },
      validate: {
        validator(value) {
          return !value || !this.departDate || value >= this.departDate;
        },
        message: "Return date must be on or after the departure date.",
      },
    },
    passengers: { type: Number, min: 1, max: 9, default: 1 },
    travelClass: { type: String, enum: ["Economy", "Premium", "Business"], default: "Economy" },
    seatPreference: { type: String, enum: ["Window", "Aisle", "Middle", "Any"], default: "Any" },
    mealPreference: { type: String, enum: ["Standard", "Vegetarian", "Vegan", "Halal", "Kosher"], default: "Standard" },
    passengerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: "" },
    specialRequests: { type: String, trim: true, default: "", maxlength: 300 },
    reference: { type: String, required: true, unique: true },
    flightNumber: { type: String, required: true },
    airline: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["confirmed", "cancelled", "completed"], default: "confirmed" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
