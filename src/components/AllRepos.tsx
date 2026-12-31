"use client";
import { useState } from "react";
import { classifyRepo, fallbackRepos, type RepoCategory } from "@/data/githubRepos";

const tabs: ("All" | RepoCategory)[] = ["All", "Security automation", "AI automation", "Client workflow", "Learning / fork"];
const shots = ["farhanabsar-multicategory-blog-autopost-1djx", "global-remote-job-engine-1hxu8", "n8n-wazuh-ip-blocker-1q6od", "n8n-workflow-autopublisher-11tui", "njmarketings-rag-chatbot-13j3t", "wpforms-claude-ai-spam-detector-1jlqh"]; // files in public/workflows
const nice = (n: string) => n.replace(/-1[a-z0-9]{4}$/, "").replace(/[-.]+/g, " ").trim();
export function AllRepos() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All"), [q, setQ] = useState("");
  const list = fallbackRepos.filter((r) => (tab === "All" || classifyRepo(r) === tab) && `${r.name} ${r.description ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="repos wrap">
      <h1>Every public repository</h1>
      <div className="tools"><input type="search" placeholder="Search, for example wazuh" aria-label="Search repositories" value={q} onChange={(e) => setQ(e.target.value)} /><div>{tabs.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div></div>
      <ul>{list.map((r) => <li key={r.name}><a href={r.html_url} target="_blank" rel="noreferrer">{nice(r.name)}</a><p>{r.description ?? ""}{shots.includes(r.name) && <> <a className="shot" href={`/workflows/${r.name}.png`} target="_blank" rel="noreferrer">See the workflow</a></>}</p><span>{[r.language, new Date(r.pushed_at).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })].filter(Boolean).join(", ")}</span></li>)}</ul>
      {!list.length && <p>Nothing matches that. Try a shorter word.</p>}
    </section>
  );
}
