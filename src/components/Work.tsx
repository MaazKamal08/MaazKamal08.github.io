"use client";
import { useRef, useState } from "react";
import { projects, type Project } from "@/data/portfolio";

const GH = "https://github.com/MaazKamal08/";
const extra: Record<string, { line: string; img?: string; alt?: string; repo?: string }> = {
  "Automated IP Blocking Pipeline": { line: "Known attackers, blocked in under 90 seconds", img: "ip", alt: "The n8n workflow that takes an address from a Wazuh alert to a firewall block", repo: "n8n-wazuh-ip-blocker-1q6od" },
  "Enterprise RAG & Agentic Systems": { line: "Assistants that answer from a company's own files", img: "rag", alt: "The n8n workflow of a document chatbot", repo: "njmarketings-rag-chatbot-13j3t" },
  "WooCommerce Bulk AI SEO Updater": { line: "A whole shop's search text, from days to minutes", img: "woo", alt: "The n8n workflow that updates products from a Google Sheet", repo: "google-sheets-woocommerce-seo-updater-1gilb" },
  "SOC AI Triage System": { line: "Security alerts that arrive already written up" },
  SmartPhish: { line: "Practice attacks that show who needs training" },
  FirewallAI: { line: "Firewall rules drafted by AI, checked before they apply" }
};
const list = Object.keys(extra).map((t) => projects.find((p) => p.title === t)!).filter(Boolean);

export function Work() {
  const dlg = useRef<HTMLDialogElement>(null), [cur, setCur] = useState<Project | null>(null);
  const open = (p: Project) => { setCur(p); dlg.current?.showModal(); };
  const pic = (p: Project) => { const x = extra[p.title]; return x.img ? <img src={`/work/${x.img}.webp`} alt={x.alt} loading="lazy" /> : null; };
  return (
    <section className="work wrap" id="work">
      <h2>Machines I have already built</h2>
      <div className="big">
        {list.slice(0, 3).map((p, i) => (
          <article key={p.title} className={`w${i}`}>
            <div className="pic">{pic(p)}</div>
            <div><h3>{extra[p.title].line}</h3><p>{p.impact}</p><button className="more" onClick={() => open(p)}>See how it works</button></div>
          </article>
        ))}
      </div>
      <div className="rest">
        {list.slice(3).map((p) => (
          <article key={p.title}><h3>{extra[p.title].line}</h3><p>{p.impact}</p><button className="more" onClick={() => open(p)}>See how it works</button></article>
        ))}
      </div>
      <dialog ref={dlg} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }} aria-label={cur?.title}>
        {cur && <div className="sheet">
          <button className="x" onClick={() => dlg.current?.close()} aria-label="Close">&times;</button>
          <h3>{cur.title}</h3><p className="st">{cur.status}</p>
          <p>{cur.problem}</p>
          <ol className="path">{cur.architecture.map((a) => <li key={a}>{a}</li>)}</ol>
          {pic(cur)}
          <div className="cols"><div><h4>What changed</h4><ul>{cur.metrics.map((m) => <li key={m}>{m}</li>)}</ul></div><div><h4>What it does</h4><ul>{cur.features.map((m) => <li key={m}>{m}</li>)}</ul></div></div>
          <p className="with">Built with {cur.stack.join(", ")}.</p>
          <div className="row"><a className="btn blue" href="#contact" onClick={() => dlg.current?.close()}>I need something like this</a>{extra[cur.title].repo && <a className="btn line" href={GH + extra[cur.title].repo} target="_blank" rel="noreferrer">See it on GitHub</a>}</div>
        </div>}
      </dialog>
    </section>
  );
}
