"use client";
import { useEffect, useRef } from "react";
import { film, wa } from "@/data/site";

const N = 61, BASE = process.env.NEXT_PUBLIC_PREVIEW ? "." : "";
const SKY: [number, string, string][] = [[0, "#c9dbf5", "#edf3fc"], [0.7, "#c9dbf5", "#eff3fb"], [0.84, "#aebfea", "#ffd9ba"], [0.905, "#28357c", "#8d5f8c"], [1, "#0f1840", "#2a3a86"]];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t))})`; };

export function Film() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, st = el.querySelector<HTMLElement>(".stage")!, cv = el.querySelector("canvas")!, g = cv.getContext("2d")!;
    const steps = [...el.querySelectorAll<HTMLElement>(".step")], at = film.map((f) => f.at), img: HTMLImageElement[] = [];
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, dir = innerWidth <= 760 ? "m" : "d";
    let P = 0, p = -1, memo = "", was = 0, low: number[] = [], raf = 0, dead = false;
    const get = (i: number) => new Promise<void>((r) => { const m = new Image(); m.onload = () => { img[i] = m; memo = ""; r(); }; m.onerror = () => r(); m.src = `${BASE}/film/${dir}/${String(i).padStart(3, "0")}.webp`; });
    const near = (i: number) => { for (let d = 0; d < N; d++) { if (img[i - d]) return img[i - d]; if (img[i + d]) return img[i + d]; } };
    (async () => {
      const rank = (i: number) => (i === 0 ? 0 : i % 10 === 0 ? 1 : i % 4 === 0 ? 2 : 3), o = [...Array(N).keys()].sort((a, b) => rank(a) - rank(b));
      await get(0);
      for (let i = 1; i < N && !dead; i += 6) await Promise.all(o.slice(i, i + 6).map(get));
    })();
    const measure = () => { low = steps.map((s) => { const d = s.firstElementChild as HTMLElement; return d.offsetTop + d.offsetHeight; }); memo = ""; };
    const sc = () => { P = cl(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - st.offsetHeight)); };
    const size = () => { measure(); sc(); };
    size(); document.fonts.ready.then(measure); addEventListener("scroll", sc, { passive: true }); addEventListener("resize", size);
    const paint = () => {
      const w = cv.clientWidth, h = cv.clientHeight, key = `${p.toFixed(4)},${w},${h}`;
      if (key === memo || !w) return; memo = key;
      const i = Math.max(1, SKY.findIndex((k) => k[0] >= p)), a = SKY[i - 1], b = SKY[i], t = cl((p - a[0]) / (b[0] - a[0]));
      st.style.background = `linear-gradient(${mix(a[1], b[1], t)},${mix(a[2], b[2], t)})`; st.classList.toggle("dark", p > 0.875);
      let n = 0; at.forEach((v, j) => { if (Math.abs(v - p) < Math.abs(at[n] - p)) n = j; });
      if (n !== was) { was = n; steps.forEach((s, j) => s.classList.toggle("on", j === n)); }
      const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * d), H = Math.round(h * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const m = near(Math.round(p * (N - 1))); if (!m) return; const R = m.width / m.height;
      if (w <= 760 || h > w) {
        let j = 0; while (j < at.length - 2 && at[j + 1] < p) j++;
        const f0 = cl((p - at[j]) / (at[j + 1] - at[j])), f = f0 * f0 * (3 - 2 * f0), top = low[j] + (low[j + 1] - low[j]) * f, room = h - 74 - top, z = Math.min((w * 1.08) / R, room * 1.12);
        g.drawImage(m, (w - z * R) / 2, h - 74 - z - Math.max(0, (room - z) / 2), z * R, z);
      } else { const z = Math.min(h * 0.99, (w * 0.64) / R); g.drawImage(m, w * 0.675 - (z * R) / 2, h * 0.995 - z, z * R, z); }
    };
    const loop = () => {
      const r = el.getBoundingClientRect();
      if (r.bottom > -80 && r.top < innerHeight + 80) { p += (P - p) * (calm || p < 0 ? 1 : 0.14); if (Math.abs(P - p) < 2e-4) p = P; paint(); }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener("scroll", sc); removeEventListener("resize", size); };
  }, []);
  return (
    <section className="film" ref={root} id="top">
      <div className="stage">
        <canvas aria-hidden="true" />
        {film.map((s, i) => (
          <div className={`step${i ? "" : " on"}`} key={s.at}>
            <div>
              {i ? <h2>{s.h}</h2> : <h1>{s.h}</h1>}
              <p>{s.p}</p>
              {i === 0 && <div className="row"><a className="btn sun" href="#try">Run a job through it</a><a className="btn line" href={wa("Hi Maaz, I saw your website.")} target="_blank" rel="noreferrer">WhatsApp me</a></div>}
              {i === film.length - 1 && <div className="row"><a className="btn sun" href="#contact">Tell me what to automate</a></div>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
