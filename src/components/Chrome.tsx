import Link from "next/link";
import { profile } from "@/data/portfolio";
import { wa } from "@/data/site";

export function Nav() {
  return (<>
    <Link className="logo" href="/">Maaz Kamal</Link>
    <nav className="nav" aria-label="Main"><a href="/#try">Try it</a><a href="/#work">Work</a><a href="/#services">Services</a><a href="/#about">About</a><a className="go" href="/#contact">Contact</a></nav>
    <nav className="bar" aria-label="Quick actions"><a href="/#try">Try it</a><a href="/#work">Work</a><a href="/#services">Services</a><a className="go" href={wa("Hi Maaz, I saw your website.")} target="_blank" rel="noreferrer">WhatsApp</a></nav>
  </>);
}
export function Footer() {
  return (<footer><div className="wrap"><p>{profile.name}<br />AI and security engineer, Karachi</p><p><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={profile.medium}>Medium</a><Link href="/repos/">All repositories</Link></p></div></footer>);
}
