// The device from the scroll film, live. Parts come from public/device/parts.json (exported by scripts/blender/core.py).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const COL: Record<string, string> = { body: "#3a2c3c", dark: "#120c14", steel: "#e6d9d2", gold: "#f0b27a", pcb: "#2b1c57", sub: "#46308a", die: "#120a10", die2: "#3b2230", tile: "#f0dfd6", coral: "#f0402c", wire: "#ff5a34", hot: "#ff5636", seam: "#ff4a2a", cool: "#9aabff", bone: "#ffd8c2", screen: "#150e2a" };
const ORDER = ["auto", "ai", "sec", "ops"] as const, Z: Record<string, number> = { ops: 0, sec: 2.35, ai: 4.75, auto: 6.75, lid: 8.35 }, MID: Record<string, number> = { auto: 0.75, ai: 1.15, sec: 1.35, ops: 1.1 };
export type Parts = Record<string, [string, number, number, number, number, number, number, number, number, ...number[]][]>;

function plate(w: number, h: number, d: number, r: number, e: number, n: number, col: string) {
  const k = 2, c: number[][] = [], u: number[][] = [], pos: number[] = [], nor: number[] = [], ix: number[] = [];
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let j = 0; j <= n; j++) { const a = (Math.PI / 2) * (q + j / n); c.push([sx * (w / 2 - r), sy * (h / 2 - r)]); u.push([Math.cos(a), Math.sin(a)]); } });
  const N = c.length, prof: [number, number][] = [];
  for (let j = 0; j <= k; j++) prof.push([(-Math.PI / 2) * (1 - j / k), -1]);
  for (let j = 0; j <= k; j++) prof.push([(Math.PI / 2) * (j / k), 1]);
  const ring = ([a, s]: [number, number], flat = 0) => { for (let i = 0; i < N; i++) { const q = r - e * (1 - Math.cos(a)); pos.push(c[i][0] + u[i][0] * q, c[i][1] + u[i][1] * q, s * (d / 2 - e) + e * Math.sin(a)); if (flat) nor.push(0, 0, flat); else nor.push(u[i][0] * Math.cos(a), u[i][1] * Math.cos(a), Math.sin(a)); } };
  prof.forEach((p) => ring(p));
  for (let g = 0; g < prof.length - 1; g++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = g * N + i, b = g * N + j; ix.push(a, b, b + N, a, b + N, a + N); }
  [-1, 1].forEach((s) => { const o = pos.length / 3; ring(prof[s < 0 ? 0 : prof.length - 1], s); pos.push(0, 0, (s * d) / 2); nor.push(0, 0, s); for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (s > 0) ix.push(o + N, o + i, o + j); else ix.push(o + N, o + j, o + i); } });
  const G = new THREE.BufferGeometry(), C = new THREE.Color(COL[col] || "#888"), cs = new Float32Array(pos.length);
  for (let i = 0; i < cs.length; i += 3) { cs[i] = C.r; cs[i + 1] = C.g; cs[i + 2] = C.b; }
  G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.BufferAttribute(cs, 3)); G.setIndex(ix);
  return G;
}
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export class Device3D {
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(24, 1, 1, 200); private comp: EffectComposer | null = null; private ro: ResizeObserver; private io: IntersectionObserver;
  private raf = 0; private on = false; private last = 0; private az = -0.5; private azT = -0.5; private touched = false; private dist = 34; private wide = true;
  private g: Record<string, THREE.Group> = {}; private hot: Record<string, THREE.MeshStandardMaterial> = {}; private heat: Record<string, number> = { auto: 0, ai: 0, sec: 0, ops: 0 }; private open = 0;
  private ball = new THREE.Group(); private light = new THREE.PointLight("#ffd9bd", 0, 9, 1.6); private glow!: THREE.MeshBasicMaterial; private halo!: THREE.SpriteMaterial; private job: { t: number; bad: boolean; hit: number } | null = null; private tags: HTMLElement[];
  private calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  onstep: (n: number) => void = () => {};
  constructor(private box: HTMLElement, parts: Parts) {
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true })); const fine = matchMedia("(pointer:fine)").matches; r.setPixelRatio(Math.min(devicePixelRatio, fine ? 1.5 : 1.6)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; box.prepend(r.domElement); this.tags = [...box.querySelectorAll<HTMLElement>(".tag")];
    this.s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; this.s.environmentIntensity = 0.2;
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d")!, gr = x.createRadialGradient(330, 110, 0, 330, 110, 300); gr.addColorStop(0, "#5c1c42"); gr.addColorStop(0.45, "#27123a"); gr.addColorStop(1, "#0b0714"); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); const bg = new THREE.CanvasTexture(c); bg.colorSpace = THREE.SRGBColorSpace; this.s.background = bg;
    const key = new THREE.DirectionalLight("#ffd9bd", 3.2); key.position.set(-8, 15, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0004; Object.assign(key.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40 }); const rim = new THREE.DirectionalLight("#8a83ff", 4); rim.position.set(12, 5, -4); const fill = new THREE.DirectionalLight("#ffb59c", 0.7); fill.position.set(-2, 3, 12); this.s.add(key, rim, fill);
    const world = new THREE.Group(); world.rotation.x = -Math.PI / 2; world.position.y = -4.6; this.s.add(world);
    const gloss = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2 }), metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.95, envMapIntensity: 3 }), matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
    for (const n in parts) {
      const by: Record<string, THREE.BufferGeometry[]> = {}, G = (this.g[n] = new THREE.Group()); world.add(G);
      for (const [m, px, py, pz, w, h, d, q, e, ...R] of parts[n]) {
        const g = plate(w, h, d, q, e, Math.max(w, h) > 1.5 ? 9 : w === h && q > w * 0.45 ? 5 : 2, m); if (R.length) g.applyMatrix4(new THREE.Matrix4().set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1)); g.translate(px, py, pz);
        const k = ["hot", "wire", "seam", "cool", "bone"].includes(m) ? "hot" : ["steel", "gold"].includes(m) ? "metal" : ["body", "pcb", "sub"].includes(m) ? "gloss" : "matte"; (by[k] ||= []).push(g);
      }
      const hot = (this.hot[n] = new THREE.MeshStandardMaterial({ color: "#000", roughness: 1 })); hot.emissive.set("#fff"); hot.vertexColors = true; hot.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor.rgb;"); };
      for (const k in by) { const m = new THREE.Mesh(mergeGeometries(by[k])!, k === "hot" ? hot : k === "metal" ? metal : k === "gloss" ? gloss : matte); m.castShadow = k !== "hot"; m.receiveShadow = k !== "hot"; G.add(m); }
    }
    for (const a of [-1.9, 1.9]) for (const b of [-1.9, 1.9]) { const g = plate(0.07, 0.07, Z.lid, 0.034, 0.01, 3, "gold"); g.translate(a, b, Z.lid / 2); world.add(new THREE.Mesh(g, metal)); }
    this.glow = new THREE.MeshBasicMaterial({ color: "#fff1e4", toneMapped: false }); const t = document.createElement("canvas"); t.width = t.height = 64; const y = t.getContext("2d")!, q = y.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.3, "rgba(255,255,255,.35)"); q.addColorStop(1, "rgba(255,255,255,0)"); y.fillStyle = q; y.fillRect(0, 0, 64, 64); this.halo = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(t), blending: THREE.AdditiveBlending, depthWrite: false, color: "#ffc9a0" }); const h = new THREE.Sprite(this.halo); h.scale.setScalar(1.5); this.ball.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), this.glow), h, this.light); this.ball.visible = false; world.add(this.ball);
    if (fine) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(r, rt); this.comp.addPass(new RenderPass(this.s, this.cam)); this.comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.5, 0.95)); this.comp.addPass(new OutputPass()); }
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(box); this.size();
    this.io = new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !this.on) { this.on = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } else if (!v) { this.on = false; cancelAnimationFrame(this.raf); } }, { rootMargin: "80px" }); this.io.observe(box);
    let x0 = 0, a0 = 0, down = false; const el = r.domElement; el.addEventListener("pointerdown", (e) => { down = true; x0 = e.clientX; a0 = this.azT; this.touched = true; el.setPointerCapture(e.pointerId); }); el.addEventListener("pointermove", (e) => { if (down) this.azT = a0 - (e.clientX - x0) * 0.007; }); ["pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, () => (down = false)));
  }
  turn(d: number) { this.touched = true; this.azT += d; }
  run(bad: boolean) { this.job = { t: this.calm ? 9 : 0, bad, hit: -1 }; this.glow.color.set("#fff1e4"); this.halo.color.set("#ffc9a0"); this.light.color.set("#ffd9bd"); }
  private size() { const w = this.box.clientWidth, h = this.box.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.comp?.setPixelRatio(this.r.getPixelRatio()); this.comp?.setSize(w, h); this.cam.aspect = w / h; this.wide = matchMedia("(min-width:901px)").matches; if (this.wide) this.cam.setViewOffset(w, h, -w * 0.15, 0, w, h); else this.cam.clearViewOffset(); this.dist = this.wide ? 30 : Math.max(30, 19 / (w / h)); this.cam.updateProjectionMatrix(); }
  private tick = (now: number) => {
    if (!this.on) return; const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; const j = this.job; this.open += (1 - this.open) * (1 - Math.exp(-dt * 1.6));
    const sp = 1.35 - 0.35 * this.open; for (const n in this.g) this.g[n].position.z = Z[n] * (n === "ops" ? 1 : this.calm ? 1 : sp);
    // the job: down the shaft, one stop per layer. Threats never leave the vault.
    if (j) {
      j.t += dt; const S = 1.55, n = Math.min(3, Math.floor(j.t / S)), stay = j.bad ? Math.min(n, 2) : n, f = cl((j.t - n * S) / 0.6), e = f * f * (3 - 2 * f), z = (k: number) => (k < 0 ? 10.4 : Z[ORDER[k]] + MID[ORDER[k]]), from = j.bad && n === 3 ? 2 : n - 1; this.ball.visible = true; this.ball.position.set(0, 0, z(from) + (z(stay) - z(from)) * e);
      if (f >= 1 && j.hit < n) { for (let k = j.hit + 1; k <= n; k++) this.heat[ORDER[k]] = 1; j.hit = n; this.onstep(n); if (j.bad && n >= 2) { this.glow.color.set("#ff3b28"); this.halo.color.set("#ff2a18"); this.light.color.set("#ff2a18"); } }
      const fade = 1 - cl((j.t - 4 * S) / 0.8); this.ball.scale.setScalar(Math.max(0.01, fade * (1 + 0.08 * Math.sin(now / 90)))); this.light.intensity = (j.bad && n >= 2 ? 12 : 22) * fade; if (j.t > 4 * S + 0.8) { this.ball.visible = false; this.job = null; }
    }
    for (const n of ORDER) { const active = j && j.hit >= 0 && ORDER[Math.min(3, j.hit)] === n; if (!active) this.heat[n] *= Math.exp(-dt * 1.4); this.hot[n].emissiveIntensity = 1.1 + 1.5 * this.heat[n]; } this.hot.lid.emissiveIntensity = 1.1;
    if (!this.touched && !this.calm) this.azT = -0.5 + 0.35 * Math.sin(now / 6000); this.az += (this.azT - this.az) * (1 - Math.exp(-dt * 6)); const el = 0.4, D = this.dist; this.cam.position.set(Math.sin(this.az) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(this.az) * Math.cos(el) * D); this.cam.lookAt(0, -0.05, 0);
    if (this.comp) this.comp.render(); else this.r.render(this.s, this.cam);
    const w = this.box.clientWidth, h = this.box.clientHeight, rt = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0); this.tags.forEach((t, i) => { const v = new THREE.Vector3(0, -4.6 + this.g[ORDER[i]].position.z + 0.4, 0).addScaledVector(rt, 3.25).project(this.cam); t.style.transform = `translate(${Math.min(((v.x + 1) / 2) * w, w - t.offsetWidth - 8)}px,${((1 - v.y) / 2) * h}px) translateY(-50%)`; t.classList.toggle("lit", this.heat[ORDER[i]] > 0.5); });
    this.raf = requestAnimationFrame(this.tick);
  };
  stop() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.r.dispose(); this.r.domElement.remove(); }
}
