// Words and links for the home page. Case-study facts live in portfolio.ts.
export const WA = "923363119749";
export const wa = (text: string) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

export const film = [
  { at: 0, h: "Your team shouldn't be doing this by hand.", p: "I'm Maaz Kamal. I build AI systems that read, sort and answer the repeat work, and security systems that catch the attacks hiding inside it." },
  { at: 0.29, h: "First, one way in.", p: "Emails, chats, forms, invoices, alerts. Everything lands on the same belt, so nothing sits in one person's inbox." },
  { at: 0.5, h: "Then something that reads.", p: "An AI model that knows your documents works out what each message is, and what it needs." },
  { at: 0.7, h: "The dangerous ones get pulled out.", p: "Fake invoices, strange logins, known attack addresses. The blocking pipeline I built at Keenu.pk goes from alert to firewall in under 90 seconds." },
  { at: 0.84, h: "Everything else gets done.", p: "Replies sent, records updated, reports filed. Whatever looks unusual goes to a person to decide." },
  { at: 1, h: "And it works the night shift.", p: "Your people come back to finished work, and a log of everything that happened." }
];

export type Job = { id: string; kind: 0 | 1 | 2 | 3; label: string; steps: [string, string, string, string]; end: string };
export const jobs: Job[] = [
  { id: "chat", kind: 2, label: "A customer writes on WhatsApp at 2 am", steps: ["The message comes in from WhatsApp", "The answer is looked up in your own documents", "Nothing suspicious in it, so it passes", "Reply sent, and the chat is saved to your CRM"], end: "Answered" },
  { id: "phish", kind: 3, label: "Someone emails a fake invoice", steps: ["The email comes in", "Sender, wording and links are read", "The link doesn't match the sender", "Locked away, and your staff are told"], end: "Stopped" },
  { id: "login", kind: 3, label: "An unknown address attacks your server", steps: ["Wazuh raises the alert", "The address is pulled out of the log", "VirusTotal and AbuseIPDB both know it", "Blocked on pfSense and Sophos, and logged"], end: "Blocked" },
  { id: "seo", kind: 1, label: "500 products need search descriptions", steps: ["Products come in from WooCommerce", "A title and description are written for each", "You approve them in a Google Sheet", "The approved ones go live in the shop"], end: "Published" },
  { id: "lead", kind: 0, label: "A new lead fills in your form", steps: ["The form comes in from your website", "AI reads what they are asking for", "It's a real person, not spam", "Added to the CRM, and sales is told"], end: "Passed to sales" }
];

export const services = [
  { img: "feed", field: "#ffb800", h: "Connect your tools", p: "WhatsApp, email, CRM, shop, sheets. I join them so work moves between them without copy and paste.", with: "n8n, Make.com, Zapier, GoHighLevel, WooCommerce" },
  { img: "read", field: "#a9cbf7", h: "AI that knows your business", p: "Assistants that answer from your own documents and say so when they don't know.", with: "LangChain, LangGraph, OpenAI, Anthropic, Pinecone, FastAPI" },
  { img: "gate", field: "#f3d9c4", h: "Security that reacts", p: "Alerts checked, written up and acted on in seconds, with a record your auditor can read.", with: "Wazuh, pfSense, Sophos, EDR, VirusTotal, MITRE ATT&CK" },
  { img: "sort", field: "#cfe3d4", h: "Someone to run it", p: "I lead AI developers and SOC analysts today. I can scope your project, review the build and answer for the result.", with: "Discovery, architecture, code review, ISO 27001, PCI DSS" }
];

export const tasks = ["answering customer messages", "copying data between systems", "writing reports", "following up leads", "checking security alerts", "something else"];
