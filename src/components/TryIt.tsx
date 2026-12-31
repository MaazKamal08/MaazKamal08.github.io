"use client";
import { useEffect, useRef, useState } from "react";
import { jobs, wa } from "@/data/site";
import type { Machine3D } from "./machine3d";

export function TryIt() {
  const box = useRef<HTMLDivElement>(null), m = useRef<Machine3D | null>(null), [on, setOn] = useState(-1), [step, setStep] = useState(-1), [dead, setDead] = useState(false);
  useEffect(() => {
    const el = box.current!; let gone = false;
    const io = new IntersectionObserver(async (e) => {
      if (!e[0].isIntersecting) return; io.disconnect();
      try {
        const [{ Machine3D }, parts] = await Promise.all([import("./machine3d"), fetch("/machine/machine.json").then((r) => r.json())]);
        if (gone) return; m.current = new Machine3D(el, parts); m.current.onstep = setStep;
      } catch { setDead(true); }
    }, { rootMargin: "900px" });
    io.observe(el);
    return () => { gone = true; io.disconnect(); m.current?.stop(); m.current = null; };
  }, []);
  const run = (i: number) => {
    setOn(i); setStep(-1); if (m.current) m.current.run(jobs[i].kind); else if (dead) setStep(3);
    if (innerWidth <= 900) box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const job = jobs[on];
  return (
    <section className="try" id="try">
      <div className={`scene${dead ? " flat" : ""}`} ref={box} role="img" aria-label="A 3D model of the machine. Drag sideways to turn it.">
        <div className="turn"><button onClick={() => m.current?.turn(0.5)} aria-label="Turn left">&#8630;</button><button onClick={() => m.current?.turn(-0.5)} aria-label="Turn right">&#8631;</button></div>
      </div>
      <div className="panel">
        <h2>Run a job through it</h2>
        <p>{job ? job.label : "Pick something that happens in a normal week and follow it."}</p>
        {job ? (
          <div className={`log${job.kind === 3 ? " bad" : ""}`} aria-live="polite">
            <ol>{job.steps.map((s, i) => <li key={s} className={i <= step ? "done" : ""}>{s}</li>)}</ol>
            <p className={`end${step >= 3 ? " done" : ""}`}>{step >= 3 ? job.end : "Working on it"}</p>
            <button className="again" onClick={() => setOn(-1)}>Pick another job</button>
          </div>
        ) : <div className="jobs">{jobs.map((j, i) => <button key={j.id} className={`k${j.kind}`} onClick={() => run(i)}>{j.label}</button>)}</div>}
      </div>
      <p className="note">This is a model, so nothing is really sent or blocked. The steps are the kind I build. <a href={wa("Hi Maaz, can you build a system that handles this: ")} target="_blank" rel="noreferrer">Ask about yours</a></p>
    </section>
  );
}
