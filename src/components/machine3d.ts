// Live version of the machine in the scroll film. Same parts list (public/machine/machine.json), exported from the Blender script.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const BZ = 1.55, HOP = -5, RD = -2.3, GT = 0.9, XE = 3.3, ARM = [4.75, 1.25], CAGE = [0.9, -3], TR = [[4, -2.35], [5.45, -2.35], [6.75, -0.9]];
const COL: Record<string, string> = { blue: "#1d49d6", yel: "#ffb800", white: "#eef1f6", dark: "#1b2030", steel: "#aab3c0", belt: "#262b3a", slab: "#8fabdb", cable: "#141826", lens: "#17307c", ink: "#22305c", line: "#a9b4c9", paper: "#f6e7c6", fold: "#cfb789", stamp: "#1d49d6", sheet: "#fbfbf8", chat: "#37b6e9", red: "#e3262e", redd: "#8f0f1a", scan: "#bfe8ff", amber: "#ffc34d", grn: "#4fdc8d", red_l: "#ff4a4a", lamp: "#fff3d6" };
type Part = [string, number, number, number, number, number, number, number, number, ...number[]];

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
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rz = 0) => g.rotateZ(rz).translate(x, y, z);
function itemGeo(k: number) {
  const L: THREE.BufferGeometry[] = [];
  if (k === 0 || k === 3) {
    L.push(plate(0.86, 0.56, 0.05, 0.03, 0.012, 3, k ? "red" : "paper")); [-1, 1].forEach((q) => L.push(at(plate(0.5, 0.022, 0.01, 0.005, 0.003, 1, k ? "redd" : "fold"), q * 0.21, 0.115, 0.028, q * 0.62)));
    L.push(k ? at(plate(0.2, 0.045, 0.012, 0.01, 0.004, 1, "paper"), 0, -0.1, 0.03) : at(plate(0.11, 0.13, 0.008, 0.01, 0.003, 1, "stamp"), 0.31, -0.16, 0.028));
  } else if (k === 1) { L.push(plate(0.6, 0.78, 0.028, 0.02, 0.008, 3, "sheet")); for (let i = 0; i < 5; i++) L.push(at(plate(i % 2 ? 0.3 : 0.42, 0.035, 0.008, 0.004, 0.002, 1, i ? "line" : "ink"), i % 2 ? -0.1 : -0.04, 0.25 - 0.12 * i, 0.016)); }
  else { L.push(plate(0.8, 0.52, 0.06, 0.17, 0.015, 5, "chat"), at(plate(0.2, 0.2, 0.058, 0.02, 0.012, 1, "chat"), -0.24, -0.27, 0, 0.785)); [-1, 0, 1].forEach((i) => L.push(at(plate(0.085, 0.085, 0.012, 0.042, 0.004, 3, "sheet"), i * 0.17, 0, 0.032))); }
  return mergeGeometries(L)!;
}
type Item = { k: number; s: number; job: number; m: THREE.Mesh; wait: number; hit: number };
const ease = (x: number) => x * x * (3 - 2 * x), cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export class Machine3D {
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(26, 1, 1, 200); private ro: ResizeObserver; private io: IntersectionObserver;
  private raf = 0; private on = false; private items: Item[] = []; private geo = [0, 1, 2, 3].map(itemGeo); private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, envMapIntensity: 0.6 });
  private az = -0.3; private azT = -0.3; private el = 0.36; private dist = 38; private tgt = new THREE.Vector3(0.1, 1.9, 0); private touched = false; private last = 0; private next = 0; private seq = 0;
  private arm = new THREE.Group(); private bits: THREE.Mesh[] = []; private tip = new THREE.Vector3(3.6, 0, 3.2); private world = new THREE.Group(); private beacon!: THREE.MeshStandardMaterial; private lens!: THREE.MeshStandardMaterial; private flash = { read: 0, gate: 0, bad: false };
  private job: Item | null = null; private calm = matchMedia("(prefers-reduced-motion:reduce)").matches; private hold = 0;
  onstep: (n: number) => void = () => {};
  constructor(private box: HTMLElement, parts: Part[]) {
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true })); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; box.prepend(r.domElement);
    this.s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; this.s.environmentIntensity = 0.38;
    const sun = new THREE.DirectionalLight("#fff0dc", 2.7); sun.position.set(-7, 14, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 40 }); this.s.add(sun, new THREE.HemisphereLight("#dfeaff", "#8ea3cc", 0.35));
    this.world.rotation.x = -Math.PI / 2; this.s.add(this.world);
    const by: Record<string, THREE.BufferGeometry[]> = {};
    for (const [m, x, y, z, w, h, d, q, e, ...R] of parts) {
      const g = plate(w, h, d, q, e, m === "slab" ? 12 : w === h && q > w * 0.49 ? 8 : 4, m);
      if (R.length) g.applyMatrix4(new THREE.Matrix4().set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1)); g.translate(x, y, z);
      const c = m === "red_l" || m === "lens" ? m : ["scan", "amber", "grn"].includes(m) ? "glow" : ["blue", "yel", "white", "red"].includes(m) ? "gloss" : m === "steel" ? "steel" : "matte"; (by[c] ||= []).push(g);
    }
    const M: Record<string, THREE.MeshStandardMaterial> = {
      gloss: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), steel: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9 }), matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), glow: new THREE.MeshStandardMaterial({ vertexColors: true, emissive: "#ffffff", emissiveIntensity: 0.25 }),
      red_l: (this.beacon = new THREE.MeshStandardMaterial({ color: "#ff8a8a", emissive: "#ff2a2a", emissiveIntensity: 0.3, roughness: 0.25 })), lens: (this.lens = new THREE.MeshPhysicalMaterial({ color: "#16286b", emissive: "#4c9bff", emissiveIntensity: 0.3, roughness: 0.05, clearcoat: 1 }))
    };
    for (const c in by) { const m = new THREE.Mesh(mergeGeometries(by[c])!, M[c]); m.castShadow = c !== "glow"; m.receiveShadow = true; this.world.add(m); }
    // a little finished work already in the trays and the cage
    TR.forEach(([x, y], k) => { for (let i = 0; i < 9; i++) { const m = this.mesh(k); m.position.set(x, y, 0.235 + i * 0.05); m.rotation.z = Math.sin(i * 7 + k) * 0.05; this.world.add(m); } });
    for (let i = 0; i < 8; i++) { const m = this.mesh(3); m.position.set(CAGE[0] - 0.4 + 0.8 * (i % 2), CAGE[1] - 0.33 + 0.64 * ((i >> 1) % 2), 0.2 + 0.07 * (i >> 2)); m.rotation.z = Math.sin(i * 5) * 0.25; this.world.add(m); }
    // arm: 2 links, 3 joints, wrist, hand
    const P = (g: THREE.BufferGeometry, m: string) => { const q = new THREE.Mesh(g, M[m]); q.castShadow = true; this.arm.add(q); this.bits.push(q); };
    P(plate(0.38, 0.38, 2.35, 0.189, 0.06, 8, "yel"), "gloss"); P(plate(0.3, 0.3, 2.35, 0.149, 0.06, 8, "yel"), "gloss"); [0.33, 0.28, 0.2].forEach((q) => P(plate(q * 1.72, q * 1.72, q * 2 + 0.06, q * 0.859, 0.03, 9, "dark"), "matte")); P(plate(0.16, 0.16, 0.3, 0.079, 0.02, 5, "steel"), "steel"); P(plate(0.62, 0.4, 0.1, 0.08, 0.03, 4, "dark"), "matte"); P(plate(0.62, 0.62, 0.62, 0.2, 0.1, 5, "yel"), "gloss"); this.world.add(this.arm);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(box); this.size();
    this.io = new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !this.on) { this.on = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } else if (!v) { this.on = false; cancelAnimationFrame(this.raf); } }, { rootMargin: "80px" }); this.io.observe(box);
    let x0 = 0, a0 = 0, down = false; const c = r.domElement;
    c.addEventListener("pointerdown", (e) => { down = true; x0 = e.clientX; a0 = this.azT; this.touched = true; c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", (e) => { if (down) this.azT = a0 - (e.clientX - x0) * 0.006; }); ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, () => (down = false)));
    for (let i = 0; i < 5; i++) { const it = this.spawn(-1); it.s = 1.7 * i + 0.4; }
  }
  private mesh(k: number) { const m = new THREE.Mesh(this.geo[k], this.mat); m.castShadow = m.receiveShadow = true; return m; }
  private spawn(job: number, kind?: number) { const k = kind ?? [0, 2, 1, 0, 3, 1, 2][this.seq++ % 7], m = this.mesh(k), it = { k, s: -2.4, job, m, wait: 0, hit: -1 }; if (job >= 0) m.scale.setScalar(1.35); this.world.add(m); this.items.push(it); return it; }
  turn(d: number) { this.touched = true; this.azT += d; }
  run(kind: number) {
    if (this.job) { this.drop(this.job); this.job = null; }
    this.items.filter((i) => i.s < 3).forEach((i) => this.drop(i)); this.next = 2.4; this.hold = 0;
    this.job = this.spawn(1, kind); if (this.calm) this.job.s = 8.2;
  }
  private drop(i: Item) { this.world.remove(i.m); this.items = this.items.filter((x) => x !== i); }
  private size() { const w = this.box.clientWidth, h = this.box.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.cam.aspect = w / h; const wide = matchMedia("(min-width:901px)").matches; if (wide) this.cam.setViewOffset(w, h, -w * 0.13, 0, w, h); else this.cam.clearViewOffset(); this.dist = wide ? Math.max(29, 58 / (w / h)) : Math.max(31, 44 / (w / h)); this.cam.updateProjectionMatrix(); }
  private place(i: Item) {
    const s = i.s, m = i.m, end = XE - HOP, g = GT - HOP; m.rotation.set(0, 0, i.k === 1 ? Math.PI / 2 : 0);
    if (s < 0) { const f = cl(-s / 2.4); m.position.set(HOP, 0, BZ + 0.06 + 4.4 * f * f); m.rotation.set(f * 2.2, f * 1.4, f * 4); }
    else if (i.k === 3 && s > g) { const q = cl((s - g) / 1.7); m.position.set(GT, -0.4 - 2.4 * q, BZ + 0.12 - 1.05 * q * q); m.rotation.x = 0.62 * Math.min(1, q * 4) * (1 - cl((q - 0.8) * 5)); }
    else if (s <= end) m.position.set(HOP + s, 0, BZ + 0.05);
    else { const q = ease(cl((s - end) / 1.9)), [tx, ty] = TR[i.k]; m.position.set(XE + (tx - XE) * q, ty * q, (BZ + 0.05) * (1 - q) + 0.69 * q + 1.5 * Math.sin(Math.PI * q)); m.rotation.z *= 1 - q; }
  }
  private link(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) { m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize()); }
  private pose(dt: number) {
    const end = XE - HOP, c = this.items.find((i) => i.k !== 3 && i.s > end - 0.05 && i.s < end + 1.9), want = c ? c.m.position.clone().add(new THREE.Vector3(0, 0, 0.75)) : new THREE.Vector3(3.6, 0, 2.9); this.tip.lerp(want, 1 - Math.exp(-dt * (c ? 16 : 3)));
    const s = new THREE.Vector3(ARM[0], ARM[1], 1.15), v = this.tip.clone().sub(s), L = 2.35, d = Math.min(v.length(), 2 * L - 0.03), u = v.normalize(), h = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), a = Math.acos(cl(d / (2 * L), -1, 1)), e = s.clone().addScaledVector(u, Math.cos(a) * L).addScaledVector(h, Math.sin(a) * L), t = s.clone().addScaledVector(u, d), ax = new THREE.Vector3().crossVectors(u, new THREE.Vector3(0, 0, 1)).normalize(), b = this.bits;
    this.link(b[0], s, e); this.link(b[1], e, t); [s, e, t].forEach((q, i) => { b[2 + i].position.copy(q); b[2 + i].quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); }); b[5].position.copy(t).z -= 0.15; b[6].position.copy(t).z -= 0.34; b[7].position.copy(s);
  }
  private tick = (now: number) => {
    if (!this.on) return; const dt = Math.min(0.12, (now - this.last) / 1000); this.last = now; const j = this.job, end = XE - HOP;
    this.next -= dt; if (this.next <= 0 && !this.calm && !(j && j.s < 2.2)) { this.spawn(-1); this.next = 1.25; }
    // the belt stops while your job is being read and checked
    const stops = [0.02, RD - HOP, GT - HOP];
    if (this.hold > 0) this.hold -= dt;
    else {
      for (const i of [...this.items]) {
        i.s += dt * (i.s < 0 ? 3 : i.s > end && i.k !== 3 ? 1.6 : 1.55);
        if (i === j) { stops.forEach((x, n) => { if (i.s >= x && i.hit < n) { i.hit = n; i.s = x; this.hold = this.calm ? 0.2 : [0.5, 1.5, 1.3][n]; this.onstep(n); if (n === 1) this.flash.read = 1; if (n === 2) { this.flash.gate = 1; this.flash.bad = i.k === 3; } } }); }
        const done = i.k === 3 ? i.s > GT - HOP + 1.75 : i.s > end + 1.9;
        if (done) { if (i === j) { this.onstep(3); this.job = null; } this.drop(i); }
      }
    }
    this.items.forEach((i) => this.place(i)); this.pose(dt);
    this.flash.read *= Math.exp(-dt * (this.hold > 0 ? 0.3 : 3)); this.flash.gate *= Math.exp(-dt * (this.hold > 0 ? 0.3 : 1.5)); this.lens.emissiveIntensity = 0.3 + 5 * this.flash.read; this.beacon.emissive.set(this.flash.gate > 0.1 && !this.flash.bad ? "#22d06a" : "#ff2a2a"); this.beacon.color.set(this.flash.gate > 0.1 && !this.flash.bad ? "#7ff0aa" : "#ff8a8a"); this.beacon.emissiveIntensity = 0.3 + 3 * this.flash.gate;
    if (!this.touched && !this.calm) this.azT = -0.3 + 0.16 * Math.sin(now / 5200); this.az += (this.azT - this.az) * (1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 1.8), f = j ? j.m.position : null, zoom = f ? 0.74 : 1; this.tgt.lerp(f ? new THREE.Vector3(f.x * 0.6, Math.min(2.6, f.z), -f.y * 0.7) : new THREE.Vector3(0.1, 1.9, 0), k);
    const D = this.cam.userData.d = (this.cam.userData.d ?? this.dist) + (this.dist * zoom - (this.cam.userData.d ?? this.dist)) * k;
    this.cam.position.set(this.tgt.x + Math.sin(this.az) * Math.cos(this.el) * D, this.tgt.y + Math.sin(this.el) * D, this.tgt.z + Math.cos(this.az) * Math.cos(this.el) * D); this.cam.lookAt(this.tgt); this.r.render(this.s, this.cam); this.raf = requestAnimationFrame(this.tick);
  };
  stop() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.r.dispose(); this.r.domElement.remove(); }
}
