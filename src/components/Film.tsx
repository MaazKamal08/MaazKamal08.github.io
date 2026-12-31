"use client";
import { useEffect, useRef } from "react";
import { film, wa } from "@/data/site";

const BASE = process.env.NEXT_PUBLIC_PREVIEW ? "." : "";
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function Film() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, st = el.querySelector<HTMLElement>(".stage")!, cv = el.querySelector("canvas")!, g = cv.getContext("2d")!;
    const steps = [...el.querySelectorAll<HTMLElement>(".step")], at = film.map((f) => f.at), img: HTMLImageElement[] = [];
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, tall = innerHeight > innerWidth, dir = tall ? "m" : "d", N = tall ? 76 : 101;
    let P = 0, p = -1, memo = "", was = 0, raf = 0, dead = false;
    const get = (i: number) => new Promise<void>((r) => { const m = new Image(); m.onload = () => { img[i] = m; memo = ""; r(); }; m.onerror = () => r(); m.src = `${BASE}/film/${dir}/${String(i).padStart(3, "0")}.webp`; });
    const near = (i: number) => { for (let d = 0; d < N; d++) { if (img[i - d]) return img[i - d]; if (img[i + d]) return img[i + d]; } };
    (async () => {
      const rank = (i: number) => (i === 0 ? 0 : i % 10 === 0 ? 1 : i % 4 === 0 ? 2 : 3), o = [...Array(N).keys()].sort((a, b) => rank(a) - rank(b));
      await get(0);
      for (let i = 1; i < N && !dead; i += 6) await Promise.all(o.slice(i, i + 6).map(get));
    })();
    // aim at a whole frame, so the picture is always sharp when scrolling stops
    const sc = () => { P = Math.round(cl(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - st.offsetHeight)) * (N - 1)) / (N - 1); };
    const size = () => { memo = ""; sc(); };
    size(); addEventListener("scroll", sc, { passive: true }); addEventListener("resize", size);
    const paint = () => {
      const w = cv.clientWidth, h = cv.clientHeight, key = `${p.toFixed(4)},${w},${h}`;
      if (key === memo || !w) return; memo = key;
      let n = 0; at.forEach((v, j) => { if (Math.abs(v - p) < Math.abs(at[n] - p)) n = j; });
      if (n !== was) { was = n; steps.forEach((s, j) => s.classList.toggle("on", j === n)); }
      const d = Math.min(devicePixelRatio || 1, 1.75), W = Math.round(w * d), H = Math.round(h * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      // full bleed: cover the screen, and blend neighbouring frames only while moving, so it reads as motion blur
      const x = p * (N - 1), a = Math.floor(x), put = (m: HTMLImageElement, o: number) => { const z = Math.max(W / m.width, H / m.height), iw = m.width * z, ih = m.height * z; g.globalAlpha = o; g.drawImage(m, (W - iw) / 2, (H - ih) * 0.42, iw, ih); };
      const k = cl((x - a - 0.3) / 0.4), m = img[a] || near(a); if (!m) return;
      if (k === 1 && img[a + 1]) put(img[a + 1], 1); else { put(m, 1); if (k > 0 && img[a] && img[a + 1]) put(img[a + 1], k); }
      g.globalAlpha = 1;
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
          <div className={`step${i ? "" : " on"}${i === 0 || i === film.length - 1 ? " ends" : ""}`} key={s.at}>
            <div>
              {i ? <h2>{s.h}</h2> : <h1>{s.h}</h1>}
              <div><p>{s.p}</p>
              {i === 0 && <div className="row"><a className="btn hot" href="#try">Run a job through it</a><a className="btn line" href={wa("Hi Maaz, I saw your website.")} target="_blank" rel="noreferrer">WhatsApp me</a></div>}
              {i === film.length - 1 && <div className="row"><a className="btn hot" href="#contact">Tell me the job</a></div>}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
