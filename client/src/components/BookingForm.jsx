import { useState } from "react";
import { createBooking } from "../api/bookings";

export const AIRPORTS = [
  { code: "MAA", city: "Chennai" },
  { code: "PNY", city: "Puducherry" },
  { code: "BLR", city: "Bengaluru" },
  { code: "BOM", city: "Mumbai" },
  { code: "DEL", city: "Delhi" },
  { code: "GOI", city: "Goa" },
  { code: "DXB", city: "Dubai" },
  { code: "SIN", city: "Singapore" },
];

const SEATS = ["Any", "Window", "Aisle", "Middle"];
const MEALS = ["Standard", "Vegetarian", "Vegan", "Halal", "Kosher"];
const CLASS_MULTIPLIER = { Economy: 1, Premium: 1.6, Business: 2.4 };
const today = new Date().toISOString().slice(0, 10);
const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const estimatePrice = ({ from, to, passengers = 1, travelClass = "Economy", tripType = "one-way" }) => {
  const base = 2500 + (Math.abs((from || "A").charCodeAt(0) - (to || "B").charCodeAt(0)) * 180);
  const trip = tripType === "round-trip" ? 1.85 : 1;
  return Math.max(1999, Math.round(base * (CLASS_MULTIPLIER[travelClass] || 1) * trip * Number(passengers || 1)));
};

export default function BookingForm({ form, setForm, onCreated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [swapped, setSwapped] = useState(0);
  const fare = estimatePrice(form);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const swap = () => {
    setForm({ ...form, from: form.to, to: form.from });
    setSwapped((n) => n + 1);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const booking = await createBooking({
        ...form,
        passengers: Number(form.passengers),
        returnDate: form.tripType === "round-trip" ? form.returnDate : undefined,
      });
      onCreated(booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="pass" onSubmit={submit}>
      <div className="pass-main">
        <div className="pass-top">
          <div className="seg" role="radiogroup" aria-label="Trip type">
            {["one-way", "round-trip"].map((t) => (
              <label key={t} className={form.tripType === t ? "on" : ""}>
                <input type="radio" name="tripType" value={t} checked={form.tripType === t} onChange={update} />
                {t === "one-way" ? "One way" : "Round trip"}
              </label>
            ))}
          </div>
          <div className="fare-chip" aria-live="polite">
            <span>Estimated fare</span>
            <strong>{inr(fare)}</strong>
          </div>
        </div>

        <div className="route-row">
          <label className="field big">
            From
            <select name="from" value={form.from} onChange={update} required>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>{a.city} ({a.code})</option>
              ))}
            </select>
          </label>

          <button type="button" className="swap" onClick={swap} aria-label="Swap airports">
            <svg key={swapped} viewBox="0 0 24 24" width="22" height="22" className="swap-icon">
              <path d="M7 7h11l-3-3M17 17H6l3 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <label className="field big">
            To
            <select name="to" value={form.to} onChange={update} required>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>{a.city} ({a.code})</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid">
          <label className="field">
            Depart
            <input type="date" name="departDate" min={today} value={form.departDate} onChange={update} required />
          </label>
          {form.tripType === "round-trip" && (
            <label className="field reveal">
              Return
              <input type="date" name="returnDate" min={form.departDate || today} value={form.returnDate} onChange={update} required />
            </label>
          )}
          <label className="field">
            Passengers
            <input type="number" name="passengers" min="1" max="9" value={form.passengers} onChange={update} />
          </label>
          <label className="field">
            Class
            <select name="travelClass" value={form.travelClass} onChange={update}>
              <option>Economy</option>
              <option>Premium</option>
              <option>Business</option>
            </select>
          </label>
          <label className="field">
            Seat
            <select name="seatPreference" value={form.seatPreference} onChange={update}>
              {SEATS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="field">
            Meal
            <select name="mealPreference" value={form.mealPreference} onChange={update}>
              {MEALS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="pass-stub">
        <label className="field">
          Passenger name
          <input name="passengerName" placeholder="As on your ID" value={form.passengerName} onChange={update} required />
        </label>
        <label className="field">
          Email
          <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update} required />
        </label>
        <label className="field">
          Phone
          <input name="phone" placeholder="Optional" value={form.phone} onChange={update} />
        </label>
        <label className="field">
          Special requests
          <textarea name="specialRequests" rows="3" maxLength="300" placeholder="Wheelchair, extra baggage note..." value={form.specialRequests} onChange={update} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="cta" disabled={loading}>{loading ? "Booking..." : "Book flight"}</button>
      </div>
    </form>
  );
}
