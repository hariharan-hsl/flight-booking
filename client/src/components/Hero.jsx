import plane from "../assets/plane.svg";

const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export default function Hero({ stats }) {
  return (
    <header className="hero">
      <nav className="nav">
        <span className="logo">Skyhop</span>
        <div className="nav-right">
          <span className="nav-pill">Live Dashboard</span>
          <span className="nav-note">React + Node + MongoDB Atlas</span>
        </div>
      </nav>

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Smart flight booking</p>
          <h1>Where to next?</h1>
          <p>Book flights, manage reservations, track revenue, and handle passenger preferences in one polished dashboard.</p>
        </div>
        <div className="stats-grid" aria-label="Booking statistics">
          <div className="stat-card"><span>Total bookings</span><strong>{stats.total}</strong></div>
          <div className="stat-card"><span>Confirmed</span><strong>{stats.confirmed}</strong></div>
          <div className="stat-card"><span>Passengers</span><strong>{stats.passengers}</strong></div>
          <div className="stat-card"><span>Revenue</span><strong>{inr(stats.revenue)}</strong></div>
        </div>
      </div>

      <svg className="route" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 200 C 300 20, 800 20, 1200 150" />
      </svg>
      <img className="plane" src={plane} alt="" />
    </header>
  );
}
