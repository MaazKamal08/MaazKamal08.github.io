"use client";
import { useState } from "react";
import { services } from "@/data/site";

export function Services() {
  const [on, setOn] = useState(1);
  return (
    <section className="serv" id="services">
      <h2 className="wrap">What I can build for you</h2>
      <div className="shelf">
        {services.map((s, i) => (
          <article key={s.img} className={`pan${on === i ? " on" : ""}`} style={{ background: s.field }} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onClick={() => setOn(i)}>
            <img src={`/machine/${s.img}.webp`} alt="" loading="lazy" width={1200} height={900} />
            <button onFocus={() => setOn(i)} aria-expanded={on === i}><h3>{s.h}</h3></button>
            <div className="txt"><p>{s.p}</p><p className="with">{s.with}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}
