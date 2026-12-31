"use client";
import { useState } from "react";
import { profile } from "@/data/portfolio";
import { tasks, wa } from "@/data/site";

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
export function Contact() {
  const [n, setN] = useState(3), [h, setH] = useState(6), [t, setT] = useState(0), [own, setOwn] = useState<string | null>(null), [mail, setMail] = useState(""), [state, setState] = useState("");
  const hours = n * h * 48, days = Math.round(hours / 8), ppl = hours / 1920, full = Math.min(240, days);
  const auto = `Hi Maaz, ${n === 1 ? "one person" : `${n} people`} on my team spend${n === 1 ? "s" : ""} about ${h} hour${h === 1 ? "" : "s"} a week${n === 1 ? "" : " each"} on ${t === tasks.length - 1 ? "a repeat job" : tasks[t]}. Can you automate it?`, msg = own ?? auto;
  const send = async () => {
    if (!mail.includes("@")) return setState("Please add your email so I can reply.");
    setState("Sending");
    try { const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ access_key: KEY, subject: "Website enquiry", email: mail, message: msg }) }); setState(r.ok ? "Sent. I'll reply by email." : "That didn't send. Please use WhatsApp instead."); } catch { setState("That didn't send. Please use WhatsApp instead."); }
  };
  return (
    <section className="cost" id="contact">
      <div className="wrap two">
        <div>
          <h2>What is it costing you now?</h2>
          <label>People doing it <output>{n}</output><input type="range" min={1} max={20} value={n} onChange={(e) => setN(+e.target.value)} /></label>
          <label>Hours a week, each <output>{h}</output><input type="range" min={1} max={30} value={h} onChange={(e) => setH(+e.target.value)} /></label>
          <p className="sum" aria-live="polite"><b>{days.toLocaleString("en")}</b> working days a year{ppl >= 1 ? `, or ${ppl.toFixed(1).replace(".0", "")} full-time ${ppl < 1.05 ? "person" : "people"}` : ""}</p>
          <div className="year" aria-hidden="true">{Array.from({ length: 240 }, (_, i) => <i key={i} className={i < full ? "f" : ""} />)}</div>
          <p className="small">Each square is one 8-hour day in a 48-week working year. {days > 240 ? "Yours fills more than one year. " : ""}How much of it can be automated depends on the job, and I'll tell you honestly.</p>
        </div>
        <div className="card">
          <h3>Send me the job</h3>
          <label>What is the work?<select value={t} onChange={(e) => setT(+e.target.value)}>{tasks.map((x, i) => <option key={x} value={i}>{x[0].toUpperCase() + x.slice(1)}</option>)}</select></label>
          <label>Message<textarea rows={4} value={msg} onChange={(e) => setOwn(e.target.value)} /></label>
          <a className="btn blue wide" href={wa(msg)} target="_blank" rel="noreferrer">Open WhatsApp to send it</a>
          {KEY ? <div className="mail"><label>Or by email<input type="email" autoComplete="email" placeholder="you@company.com" value={mail} onChange={(e) => setMail(e.target.value)} /></label><button className="btn line" onClick={send}>Send</button><p role="status">{state}</p></div>
            : <a className="btn line wide" href={`mailto:${profile.email}?subject=${encodeURIComponent("A job to automate")}&body=${encodeURIComponent(msg)}`}>Write an email instead</a>}
          <p className="small">{profile.phone}<br />{profile.email}<br />Karachi. I work with clients anywhere, remotely.</p>
        </div>
      </div>
    </section>
  );
}
