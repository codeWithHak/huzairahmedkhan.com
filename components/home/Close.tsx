"use client";
import Image from "next/image";
import { BriefActions, BriefFields, BriefLines } from "./brief/Brief";
import { useHome } from "./store";
import "./Close.css";

export function Close() {
  const { named, product } = useHome();
  const who = named ? product : "your product";
  // Two numbers the CSS uses to keep any name inside the headline: its longest word, and a scale for long names.
  const longest = Math.max(7, ...who.split(/\s+/).map((w) => w.length));
  const fit = { "--w": longest, "--k": Math.min(1, 33 / (21 + who.length)).toFixed(3) } as React.CSSProperties;
  return (
    <section id="book" className="close" aria-labelledby="close-title">
      <div className="wrap close-in">
        <h2 id="close-title" style={fit}>
          Does {who} work in Claude? <span className="lime">Soon you can say yes.</span>
        </h2>
        <figure className="close-who">
          <div className="close-pic">
            <Image
              className="close-me"
              src="/home/img/portrait.webp"
              alt="Huzair Ahmed Khan"
              width={805}
              height={1319}
              sizes="(min-width: 1700px) 500px, (min-width: 768px) 34vw, 60vw"
            />
          </div>
          <figcaption>
            <b>Huzair Ahmed Khan</b>
            <span>I build it myself.</span>
          </figcaption>
        </figure>
        <div className="close-sheet">
          <h3>Your brief for the call</h3>
          <div className="close-brief">
            <BriefFields at="close" />
            <BriefLines at="close" />
          </div>
          <div className="close-go">
            <p className="close-promise">
              You leave the call with the first tools I&apos;d build, dates and a fixed price.
            </p>
            <BriefActions magnetic />
          </div>
        </div>
      </div>
    </section>
  );
}
