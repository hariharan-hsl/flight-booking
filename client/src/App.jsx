import { useEffect, useMemo, useState } from "react";
import Hero from "./components/Hero";
import BookingForm from "./components/BookingForm";
import Destinations from "./components/Destinations";
import BookingList from "./components/BookingList";
import { fetchBookings, fetchBookingStats, cancelBooking, updateBooking } from "./api/bookings";

const emptyForm = {
  tripType: "one-way",
  from: "MAA",
  to: "DEL",
  departDate: "",
  returnDate: "",
  passengers: 1,
  travelClass: "Economy",
  seatPreference: "Any",
  mealPreference: "Standard",
  passengerName: "",
  email: "",
  phone: "",
  specialRequests: "",
};

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, cancelled: 0, revenue: 0, passengers: 0 });
  const [filters, setFilters] = useState({ q: "", status: "all", sort: "newest" });
  const [freshId, setFreshId] = useState(null);
  const [toast, setToast] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async (nextFilters = filters) => {
    setLoading(true);
    setLoadError("");
    try {
      const [b, s] = await Promise.all([fetchBookings(nextFilters), fetchBookingStats()]);
      setBookings(b);
      setStats(s);
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setTimeout(() => { load(filters); }, 250);
    return () => clearTimeout(t);
  }, [filters.q, filters.status, filters.sort]);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3500); };

  const handleCreated = async (booking) => {
    setFreshId(booking._id);
    notify(`Booked! ${booking.reference} • ${booking.flightNumber}`);
    setForm({ ...emptyForm, from: form.from, to: form.to });
    await load(filters);
  };

  const handleCancel = async (id) => {
    const updated = await cancelBooking(id);
    setBookings((list) => list.map((b) => (b._id === id ? updated : b)));
    setStats(await fetchBookingStats().catch(() => stats));
    notify(`Booking ${updated.reference} cancelled`);
  };

  const handleUpdate = async (id, payload) => {
    const updated = await updateBooking(id, payload);
    setBookings((list) => list.map((b) => (b._id === id ? updated : b)));
    notify(`Booking ${updated.reference} updated`);
  };

  const activeCount = useMemo(() => bookings.filter((b) => b.status === "confirmed").length, [bookings]);

  return (
    <>
      <Hero stats={stats} />
      <main className="container">
        <BookingForm form={form} setForm={setForm} onCreated={handleCreated} />
        {loadError && <p className="error banner-error">Could not reach the server: {loadError}</p>}
        <Destinations onPick={(code) => setForm((f) => ({ ...f, to: code === f.from ? f.to : code }))} />
        <BookingList
          bookings={bookings}
          loading={loading}
          filters={filters}
          setFilters={setFilters}
          onCancel={handleCancel}
          onUpdate={handleUpdate}
          highlightId={freshId}
          activeCount={activeCount}
        />
      </main>
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
