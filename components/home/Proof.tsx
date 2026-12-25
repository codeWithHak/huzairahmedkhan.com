import Image from "next/image";
import { PROOF } from "@/lib/home/content";
import { ProofBars } from "./ProofBars";
import "./Proof.css";

const [errors, sheets] = PROOF.time;
const [matchWhat, matchAfter] = PROOF.match.what.split(/ (?=The CEO)/);

/* One mark per member, 14,500 in all. A pattern draws the matched ones, so the
   whole field is three SVG nodes. The 0.3% that didn't match are cut out of it. */
const MEMBERS = 14500;
const UNMATCHED = Math.round(MEMBERS * 0.003);

function unmatchedPath(cols: number) {
  const seen = new Set<number>();
  let seed = 41;
  while (seen.size < UNMATCHED) {
    seed = (seed * 48271) % 2147483647;
    seen.add(seed % MEMBERS);
  }
  return [...seen].map((n) => ({ x: n % cols, y: Math.floor(n / cols) }));
}

function Field({ cols, className }: { cols: number; className: string }) {
  const rows = MEMBERS / cols;
  const id = `proof-mark-${cols}`;
  const gaps = unmatchedPath(cols);
  return (
    <svg className={`proof-field ${className}`} viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true">
      <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
        <rect width="0.8" height="0.8" fill="var(--ink)" />
      </pattern>
      <rect width={cols} height={rows} fill={`url(#${id})`} />
      <path d={gaps.map(({ x, y }) => `M${x - 0.2} ${y - 0.2}h1.2v1.2h-1.2z`).join("")} fill="var(--bg)" />
    </svg>
  );
}

export function Proof() {
  return (
    <section id="results" className="proof" aria-labelledby="proof-title">
      <div className="wrap">
        <h2 id="proof-title">
          11 department heads work through my MCP server. <span className="lime">It&rsquo;s live in Claude today.</span>
        </h2>

        <div className="proof-jj">
          <div className="proof-jj-text">
            <h3>{PROOF.jj.name}</h3>
            <p className="proof-jj-client">{PROOF.jj.client}</p>
            <p className="proof-jj-body">{PROOF.jj.body}</p>
            <p className="muted">{PROOF.jj.build}</p>
          </div>
          <figure className="proof-shot">
            <div className="proof-shot-crop">
              <Image
                src="/home/img/jj-brain-tools-2x.webp"
                width={1960}
                height={988}
                unoptimized
                alt="The JJ Brain connector page in Claude, listing nine tools: Add cba, Add tasks, Begin session, Find person, Get my plan, Get progress, Record value, Start work and Update task."
              />
            </div>
            <div className="proof-beam" aria-hidden="true" />
            <div className="proof-line">
              <Image
                src="/home/img/jj-brain-line.webp"
                width={2570}
                height={160}
                unoptimized
                alt="The Update task description, enlarged: “Saves nothing the first time: it checks everything and returns summary…”"
              />
            </div>
            <figcaption>
              <span className="proof-point">
                The five tools that change something all start with this line.{" "}
                <span className="proof-point-wide">
                  Claude is set to &ldquo;Always allow&rdquo; and the first call still saves nothing.
                </span>
              </span>
              <span className="proof-caption">
                A real screenshot of my connector in Claude, with one line enlarged.
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="proof-time">
          <ProofBars {...sheets} size="big" notches={[40 * 60, 8 * 60]} />
          <ProofBars {...errors} size="small" notches={[60, 15]} />
          <p className="proof-note">
            Each pair is drawn to scale. A week is 40 working hours, and that bar shows three weeks, the lower figure. Its notches are weeks and days.
          </p>
        </div>

        <div className="proof-match">
          <div className="proof-match-text">
            <h3>
              <span className="proof-match-value">{PROOF.match.value}</span> {matchWhat}
            </h3>
            <p className="muted">Each mark is one member. The gaps are the 0.3% that didn&rsquo;t match.</p>
          </div>
          <Field cols={116} className="proof-field-phone" />
          <Field cols={145} className="proof-field-wide" />
        </div>
        <p className="proof-after">{matchAfter}</p>
      </div>
    </section>
  );
}
