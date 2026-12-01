const router = require("express").Router();
const { createBooking, getBookings, cancelBooking, getBookingStats, updateBooking } = require("../controllers/bookingController");

router.get("/stats", getBookingStats);
router.route("/").get(getBookings).post(createBooking);
router.route("/:id").patch(updateBooking);
router.patch("/:id/cancel", cancelBooking);

module.exports = router;
