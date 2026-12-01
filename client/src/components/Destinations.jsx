import goa from "../assets/goa.svg";
import delhi from "../assets/delhi.svg";
import dubai from "../assets/dubai.svg";

const PLACES = [
  { city: "Goa", code: "GOI", img: goa, tag: "Beaches from Rs 3,499" },
  { city: "Delhi", code: "DEL", img: delhi, tag: "Heritage from Rs 4,199" },
  { city: "Dubai", code: "DXB", img: dubai, tag: "Skylines from Rs 14,999" },
];

export default function Destinations({ onPick }) {
  return (
    <section className="section">
      <h2>Popular right now</h2>
      <div className="dest-grid">
        {PLACES.map((p) => (
          <button key={p.code} className="dest" onClick={() => onPick(p.code)}>
            <img src={p.img} alt={`${p.city} illustration`} />
            <span className="dest-label">
              <strong>{p.city}</strong>
              <small>{p.tag}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
