const Booking = require("../models/Booking");

const AIRLINES = ["Skyhop Air", "IndiFly", "BlueJet", "AeroVista"];
const CLASS_MULTIPLIER = { Economy: 1, Premium: 1.6, Business: 2.4 };

const makeReference = () => "SK" + Math.random().toString(36).slice(2, 8).toUpperCase();
const makeFlightNumber = () => `SH${Math.floor(100 + Math.random() * 900)}`;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const estimatePrice = ({ from, to, passengers = 1, travelClass = "Economy", tripType = "one-way" }) => {
  const base = 2500 + (Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) * 180);
  const trip = tripType === "round-trip" ? 1.85 : 1;
  const total = Math.round(base * (CLASS_MULTIPLIER[travelClass] || 1) * trip * Number(passengers));
  return Math.max(1999, total);
};

exports.createBooking = async (req, res, next) => {
  try {
    const {
      passengerName,
      email,
      phone,
      from,
      to,
      departDate,
      tripType,
      returnDate,
      passengers,
      travelClass,
      seatPreference,
      mealPreference,
      specialRequests,
    } = req.body || {};

    if (!passengerName || !email || !from || !to || !departDate) {
      return res.status(400).json({ message: "Name, email, from, to and departure date are required." });
    }
    if (from === to) {
      return res.status(400).json({ message: "Departure and destination must be different." });
    }
    if (tripType === "round-trip" && (!returnDate || new Date(returnDate) < new Date(departDate))) {
      return res.status(400).json({ message: "Return date must be on or after the departure date." });
    }

    const normalized = {
      tripType: tripType || "one-way",
      from: String(from).toUpperCase(),
      to: String(to).toUpperCase(),
      passengers: Math.max(1, Math.min(9, Number(passengers) || 1)),
      travelClass: travelClass || "Economy",
    };

    const booking = await Booking.create({
      ...normalized,
      passengerName,
      email,
      phone: phone || "",
      departDate,
      returnDate: normalized.tripType === "round-trip" ? returnDate : undefined,
      seatPreference: seatPreference || "Any",
      mealPreference: mealPreference || "Standard",
      specialRequests: specialRequests || "",
      reference: makeReference(),
      flightNumber: makeFlightNumber(),
      airline: pick(AIRLINES),
      price: estimatePrice(normalized),
    });
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

exports.getBookings = async (req, res, next) => {
  try {
    const { q = "", status = "all", sort = "newest" } = req.query || {};
    const filter = {};
    if (status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ reference: rx }, { passengerName: rx }, { from: rx }, { to: rx }, { flightNumber: rx }];
    }
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      depart: { departDate: 1 },
      price: { price: -1 },
    };
    const bookings = await Booking.find(filter).sort(sortMap[sort] || sortMap.newest).limit(50);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

exports.getBookingStats = async (_req, res, next) => {
  try {
    const [stats] = await Booking.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          confirmed: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
          revenue: { $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$price", 0] } },
          passengers: { $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$passengers", 0] } },
        },
      },
    ]);
    res.json({
      total: stats?.total || 0,
      confirmed: stats?.confirmed || 0,
      cancelled: stats?.cancelled || 0,
      revenue: stats?.revenue || 0,
      passengers: stats?.passengers || 0,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateBooking = async (req, res, next) => {
  try {
    const allowed = ["seatPreference", "mealPreference", "specialRequests", "phone", "passengerName", "email"];
    const updates = {};
    for (const key of allowed) if (req.body?.[key] !== undefined) updates[key] = req.body[key];
    const booking = await Booking.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: "cancelled" }, { new: true });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json(booking);
  } catch (err) {
    next(err);
  }
};
