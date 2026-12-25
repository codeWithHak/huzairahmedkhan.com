"use client";
import Image from "next/image";
import { BriefActions, BriefFields, BriefLines } from "./brief/Brief";
import { useHome } from "./store";
import "./Close.css";

export function Close() {
  const { named, product } = useHome();
  return (
    <section id="book" className="close" aria-labelledby="close-title">
      <div className="wrap close-in">
        <h2 id="close-title">
          Your users are already asking. <span className="lime">Let {named ? product : "your product"} answer.</span>
        </h2>
        <div className="close-stage">
          <Image
            className="close-me"
            src="/home/img/portrait.webp"
            alt="Huzair Ahmed Khan"
            width={805}
            height={1319}
            sizes="(min-width: 1024px) 520px, 80vw"
          />
          <div className="close-sheet">
            <h3>Your brief for the call</h3>
            <BriefFields />
            <BriefLines />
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
