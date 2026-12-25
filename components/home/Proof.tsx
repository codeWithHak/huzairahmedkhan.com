import Image from "next/image";
import Link from "next/link";
import { PROOF } from "@/lib/home/content";
import { ProofBars, ProofSeen } from "./ProofBars";
import "./Proof.css";

const [errors, sheets] = PROOF.time;
const [matchWhat, matchAfter] = PROOF.match.what.split(/ (?=The CEO)/);

/* Where the five tools that change data sit in the 988px-tall screenshot. */
const WRITE_ROWS = [230, 318, 758, 846, 934];

/* One mark per member, 14,500 in all. A pattern draws the matched ones, so the
   whole field is a handful of SVG nodes. The 0.3% that didn't match are cut out of it. */
const MEMBERS = 14500;
const UNMATCHED = Math.round(MEMBERS * 0.003);

function unmatched(cols: number) {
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
  return (
    <svg className={`proof-field ${className}`} viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true">
      <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
        <rect width="0.7" height="0.7" fill="var(--ink)" />
      </pattern>
      <rect width={cols} height={rows} fill={`url(#${id})`} />
      <rect className="proof-field-cover" width={cols} height={rows} fill="var(--bg)" />
      <path
        className="proof-field-gaps"
        d={unmatched(cols).map(({ x, y }) => `M${x - 0.3} ${y - 0.3}h1.3v1.3h-1.3z`).join("")}
        fill="var(--bg)"
      />
    </svg>
  );
}

export function Proof() {
  return (
    <section id="results" className="proof" aria-labelledby="proof-title">
      <div className="wrap">
        <h2 id="proof-title">
          {PROOF.jj.headline[0]} <span className="lime">{PROOF.jj.headline[1]}</span>
        </h2>

        <figure className="proof-shot">
          <div className="proof-shot-crop">
            <Image
              src="/home/img/jj-brain-tools-2x.webp"
              width={1960}
              height={988}
              unoptimized
              alt="The JJ Brain connector page in Claude, listing nine tools: Add cba, Add tasks, Begin session, Find person, Get my plan, Get progress, Record value, Start work and Update task. Five of them begin with the line quoted next to it."
            />
          </div>
          <div className="proof-rail" aria-hidden="true">
            <svg viewBox="0 0 10 988" preserveAspectRatio="none">
              <path d={`${WRITE_ROWS.map((y) => `M0 ${y}H10`).join("")}M10 ${WRITE_ROWS[0]}V${WRITE_ROWS[4]}`} />
            </svg>
          </div>
          <div className="proof-says">
            <blockquote>
              &ldquo;Saves nothing the first time: it checks everything and returns <code>summary&hellip;</code>&rdquo;
            </blockquote>
            <p className="proof-five">
              Five of the nine tools can change data. Each one checks everything first and saves nothing until the
              person approves.
            </p>
          </div>
          <figcaption>
            A real screenshot of my connector in Claude<span className="proof-cropped">, cropped to the tool names</span>.
            The line is quoted from the five marked rows.
          </figcaption>
        </figure>

        <div className="proof-jj">
          <div className="proof-jj-name">
            <h3>{PROOF.jj.name}</h3>
            <p>{PROOF.jj.client}</p>
          </div>
          <p className="proof-jj-body">{PROOF.jj.body}</p>
          <div className="proof-jj-more">
            <p>{PROOF.jj.build}</p>
            <p>{PROOF.jj.screens}</p>
          </div>
          <Link className="proof-link" href="/work/jj-brain">
            Read the JJ Brain case study
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
            </svg>
          </Link>
        </div>

        <div className="proof-also">
          <div className="proof-also-grid">
            <div className="proof-time">
              <h3>I also do Salesforce and data work.</h3>
              <ProofBars {...sheets} />
              <ProofBars {...errors} />
              <p className="proof-note">Bars are to scale, counting 3 weeks of 40 hours.</p>
            </div>
            <ProofSeen className="proof-match">
              <p className="proof-match-value">{PROOF.match.value}</p>
              <p className="proof-match-what">{matchWhat}</p>
              <p className="proof-match-after">{matchAfter}</p>
              <Field cols={116} className="proof-field-phone" />
              <Field cols={145} className="proof-field-wide" />
              <p className="proof-note">Each mark is one member. The gaps are the 0.3% that didn&rsquo;t match.</p>
            </ProofSeen>
          </div>
        </div>
      </div>
    </section>
  );
}
