import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://maazkamal08.github.io"),
  title: {
    default: "Maaz Kamal, AI automation and security engineer",
    template: "%s | Muhammad Maaz Kamal"
  },
  description:
    "I build AI systems that read, sort and answer your team's repeat work, and security automation that stops attacks. Karachi, working with clients worldwide.",
  keywords: [
    "AI Engineer",
    "Cybersecurity Engineer",
    "SOC Analyst",
    "Full Stack AI Engineer",
    "GenAI Engineer",
    "Agentic AI Engineer",
    "Security Automation",
    "n8n",
    "Wazuh",
    "LangChain"
  ],
  authors: [{ name: "Muhammad Maaz Kamal", url: "https://github.com/MaazKamal08" }],
  creator: "Muhammad Maaz Kamal",
  openGraph: {
    type: "website",
    url: "https://maazkamal08.github.io",
    title: "Maaz Kamal, AI automation and security engineer",
    description:
      "AI automation for the repeat work, and security that stops the attacks hiding inside it.",
    siteName: "Muhammad Maaz Kamal Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Maaz Kamal, AI automation and security engineer"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Maaz Kamal, AI automation and security engineer",
    description: "AI automation for the repeat work, and security that stops the attacks hiding inside it.",
    images: ["/og-image.png"]
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light",
  themeColor: "#c9dbf5"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Muhammad Maaz Kamal",
    jobTitle: "AI Security Engineer",
    email: "mailto:muhammadmaazkamal@gmail.com",
    telephone: "+923363119749",
    url: "https://maazkamal08.github.io",
    sameAs: ["https://github.com/MaazKamal08", "https://www.linkedin.com/in/mmaazkamal", "https://medium.com/@muhammadmaazkamal"],
    image: "https://maazkamal08.github.io/maaz-profile.jpg",
    knowsAbout: [
      "AI Engineering",
      "Cybersecurity",
      "SOC Operations",
      "Security Automation",
      "RAG",
      "Agentic AI",
      "n8n",
      "Wazuh"
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
