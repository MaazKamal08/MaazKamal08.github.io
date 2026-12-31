// Words and links for the home page. Case-study facts live in portfolio.ts.
export const WA = "923363119749";
export const wa = (text: string) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

export const film = [
  { at: 0, h: "AI that does the work. Security that guards it.", p: "I build systems that take repeat work off your team, and stop the attacks hiding inside it." },
  { at: 0.275, h: "Four parts, one system", p: "This is what I build for a business, taken apart so you can see what each part does." },
  { at: 0.42, h: "Your tools, joined up", p: "WhatsApp, email, CRM, shop and sheets pass work to each other. Nobody copies and pastes." },
  { at: 0.565, h: "Answers from your own files", p: "An assistant that reads your documents, replies in seconds, and says so when it doesn't know." },
  { at: 0.71, h: "Attacks shut out in seconds", p: "Every alert is checked and the bad ones are blocked. At Keenu.pk, my pipeline does it in under 90 seconds." },
  { at: 0.855, h: "Someone watching all of it", p: "Dashboards, reports and a record of every action. I lead the people who run it, too." },
  { at: 1, h: "Now put it to work for you", p: "Tell me the job your team is tired of doing." }
];

export type Job = { id: string; bad?: boolean; label: string; steps: [string, string, string, string]; end: string };
export const jobs: Job[] = [
  { id: "chat", label: "A customer writes on WhatsApp at 2 am", steps: ["The message comes in from WhatsApp", "The answer is looked up in your own documents", "Nothing suspicious in it, so it passes", "Reply sent, and the chat is saved to your CRM"], end: "Answered" },
  { id: "phish", bad: true, label: "Someone emails a fake invoice", steps: ["The email comes in", "Sender, wording and links are read", "The link doesn't match the sender", "Locked away, and your staff are told"], end: "Stopped" },
  { id: "login", bad: true, label: "An unknown address attacks your server", steps: ["Wazuh raises the alert", "The address is pulled out of the log", "VirusTotal and AbuseIPDB both know it", "Blocked on pfSense and Sophos, and logged"], end: "Blocked" },
  { id: "seo", label: "500 products need search descriptions", steps: ["Products come in from WooCommerce", "A title and description are written for each", "You approve them in a Google Sheet", "The approved ones go live in the shop"], end: "Published" },
  { id: "lead", label: "A new lead fills in your form", steps: ["The form comes in from your website", "AI reads what they are asking for", "It's a real person, not spam", "Added to the CRM, and sales is told"], end: "Passed to sales" }
];

export const services = [
  { img: "auto", h: "Automation", p: "I join the tools you already use, so orders, leads and messages move by themselves.", with: "n8n, Make.com, Zapier, GoHighLevel, WooCommerce" },
  { img: "ai", h: "AI", p: "Assistants and agents that answer from your own documents and say so when they don't know.", with: "LangChain, LangGraph, OpenAI, Anthropic, Pinecone, FastAPI" },
  { img: "sec", h: "Security", p: "Alerts checked, written up and acted on in seconds, with a record your auditor can read.", with: "Wazuh, pfSense, Sophos, EDR, VirusTotal, MITRE ATT&CK" },
  { img: "ops", h: "Operations", p: "I lead AI developers and SOC analysts today. I can scope your project, review the build and answer for the result.", with: "Discovery, architecture, code review, ISO 27001, PCI DSS" }
];

export const tasks = ["answering customer messages", "copying data between systems", "writing reports", "following up leads", "checking security alerts", "something else"];
