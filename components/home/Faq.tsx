import { FAQ } from "@/lib/home/content";
import "./Faq.css";

export function Faq() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <h2 id="faq-title">
          Questions people ask <span className="lime">before booking.</span>
        </h2>
        <div className="faq-list">
          {FAQ.map(({ q, a }, i) => (
            <details key={q} open={i === 0}>
              <summary>
                <h3>{q}</h3>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M1 10h18" />
                  <path className="faq-upright" d="M10 1v18" />
                </svg>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
