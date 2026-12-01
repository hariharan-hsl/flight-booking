import { useState } from "react";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

function EditPanel({ booking, onSave, onClose }) {
  const [draft, setDraft] = useState({
    passengerName: booking.passengerName || "",
    email: booking.email || "",
    phone: booking.phone || "",
    seatPreference: booking.seatPreference || "Any",
    mealPreference: booking.mealPreference || "Standard",
    specialRequests: booking.specialRequests || "",
  });
  const [saving, setSaving] = useState(false);
  const update = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await onSave(draft); onClose(); } finally { setSaving(false); }
  };

  return (
    <form className="edit-panel" onSubmit={submit}>
      <label className="field"><span>Name</span><input name="passengerName" value={draft.passengerName} onChange={update} required /></label>
      <label className="field"><span>Email</span><input type="email" name="email" value={draft.email} onChange={update} required /></label>
      <label className="field"><span>Phone</span><input name="phone" value={draft.phone} onChange={update} /></label>
      <label className="field"><span>Seat</span><select name="seatPreference" value={draft.seatPreference} onChange={update}>{["Any","Window","Aisle","Middle"].map((x)=><option key={x}>{x}</option>)}</select></label>
      <label className="field"><span>Meal</span><select name="mealPreference" value={draft.mealPreference} onChange={update}>{["Standard","Vegetarian","Vegan","Halal","Kosher"].map((x)=><option key={x}>{x}</option>)}</select></label>
      <label className="field full"><span>Requests</span><textarea name="specialRequests" rows="2" maxLength="300" value={draft.specialRequests} onChange={update} /></label>
      <div className="edit-actions">
        <button type="button" className="ghost-btn" onClick={onClose}>Close</button>
        <button className="mini-cta" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
      </div>
    </form>
  );
}

export default function BookingList({ bookings, loading, filters, setFilters, onCancel, onUpdate, highlightId, activeCount }) {
  const [editingId, setEditingId] = useState(null);

  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>Your bookings</h2>
          <p className="section-sub">{activeCount} active reservation{activeCount !== 1 ? "s" : ""}</p>
        </div>
        <div className="filters">
          <input className="filter-input" placeholder="Search ref, name, route..." value={filters.q} onChange={(e)=>setFilters({ ...filters, q: e.target.value })} />
          <select className="filter-input" value={filters.status} onChange={(e)=>setFilters({ ...filters, status: e.target.value })}>
            <option value="all">All status</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option>
          </select>
          <select className="filter-input" value={filters.sort} onChange={(e)=>setFilters({ ...filters, sort: e.target.value })}>
            <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="depart">Departure</option><option value="price">Price</option>
          </select>
        </div>
      </div>

      {loading ? <p className="empty">Loading bookings...</p> : bookings.length === 0 ? (
        <p className="empty">No bookings found. Try changing filters or create a new booking above.</p>
      ) : (
        <ul className="tickets">
          {bookings.map((b) => (
            <li key={b._id} className={`ticket ${b.status} ${b._id === highlightId ? "fresh" : ""}`}>
              <div className="ticket-main">
                <div className="ticket-route">
                  <strong>{b.from}</strong><span className="line" /><strong>{b.to}</strong>
                </div>
                <div className="ticket-meta">
                  <span className="meta-strong">{b.passengerName}</span>
                  <span>{fmt(b.departDate)}{b.returnDate ? ` - ${fmt(b.returnDate)}` : ""} • {b.passengers} pax • {b.travelClass}</span>
                  <span>{b.airline} {b.flightNumber} • Seat: {b.seatPreference} • Meal: {b.mealPreference}</span>
                  {b.specialRequests ? <span className="meta-note">Note: {b.specialRequests}</span> : null}
                </div>
              </div>
              <div className="ticket-end">
                <span className={`status-pill ${b.status}`}>{b.status}</span>
                <strong className="price">{inr(b.price)}</strong>
                <code>{b.reference}</code>
                <div className="ticket-actions">
                  {b.status === "confirmed" && <button className="ghost-btn" onClick={() => setEditingId(editingId === b._id ? null : b._id)}>{editingId === b._id ? "Hide" : "Edit"}</button>}
                  {b.status === "confirmed" ? <button className="link" onClick={() => onCancel(b._id)}>Cancel</button> : <em>Locked</em>}
                </div>
              </div>
              {editingId === b._id && <EditPanel booking={b} onClose={() => setEditingId(null)} onSave={(payload) => onUpdate(b._id, payload)} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
