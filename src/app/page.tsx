import Link from "next/link";
import { Film } from "@/components/Film";
import { TryIt } from "@/components/TryIt";
import { Work } from "@/components/Work";
import { Services } from "@/components/Services";
import { Contact } from "@/components/Contact";
import { Nav, Footer } from "@/components/Chrome";
import { certifications } from "@/data/portfolio";
import { fallbackRepos } from "@/data/githubRepos";
import { mediumPosts } from "@/data/mediumPosts";

const jobs = [
  ["Now", "Keenu.pk, Karachi", "AI Security Engineer and SOC Lead since October 2024. I run the analysts who watch for attacks around the clock, and build the systems that help them. Time to detect a threat is down 35%."],
  ["Now", "NJ Marketing Group, Canada", "I have led AI, automation and engineering since January 2025, after two years there as AI/ML engineer. More than 10 client projects at a time."],
  ["2023 to 2024", "CommTel, Karachi", "Security analyst. I cut the time to contain an incident from 4 hours to 90 minutes, and false alarms by 25%."]
];
const best = ["Certified LLM Security Professional (CLLMSP)", "n8n Course Level 1", "ISO/IEC 27001:2022 Information Security Associate", "Security Awareness Specialist", "Detection Engineering Alert Disposition", "Claude 101"];

export default function Home() {
  const certs = certifications.filter((c) => !c.name.includes("MOCK")), top = best.map((n) => certs.find((c) => c.name === n)!).filter(Boolean), rest = certs.filter((c) => !best.includes(c.name)), repos = fallbackRepos.filter((r) => !r.fork).length;
  return (<>
    <Nav />
    <main>
      <Film /><TryIt /><Work /><Services />
      <section className="about" id="about"><div className="wrap">
        <div className="who">
          <img src="/maaz-profile.jpg" alt="Muhammad Maaz Kamal" width={400} height={400} loading="lazy" />
          <div><h2>One person who does both halves</h2><p className="lead">Most automation people don't think about attackers, and most security people don't build products. I have worked in both for more than four years, so what I hand over is useful and safe to leave running.</p>
            <div className="row"><a className="btn hot" href="/Maaz_Kamal_AI_Automation_Resume.pdf">AI résumé (PDF)</a><a className="btn line" href="/Maaz_Kamal_Security_Resume.pdf">Security résumé (PDF)</a></div></div>
        </div>
        <dl className="jobsl">{jobs.map(([w, c, t]) => <div key={c}><dt>{c}<span>{w}</span></dt><dd>{t}</dd></div>)}</dl>
        <div className="proof">
          <div><h3>Certificates</h3><ul>{top.map((c) => <li key={c.name}>{c.name}<span>{c.issuer}, {c.date}</span></li>)}</ul>
            <details><summary>{rest.length} more</summary><ul>{rest.map((c) => <li key={c.name}>{c.name}<span>{c.issuer}, {c.date}</span></li>)}</ul></details></div>
          <div><h3>Written down</h3><ul>{mediumPosts.slice(0, 3).map((p) => <li key={p.link}><a href={p.link} target="_blank" rel="noreferrer">{p.title}</a><span>Medium, {new Date(p.pubDate).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</span></li>)}<li><Link href="/repos/">{repos} public repositories on GitHub</Link><span>Workflows and scripts you can read and reuse</span></li></ul></div>
        </div>
      </div></section>
      <Contact />
    </main>
    <Footer />
  </>);
}
