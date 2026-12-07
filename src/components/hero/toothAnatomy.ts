/**
 * Anatomical cross-section of a lower molar, drawn in a 2D "plate" coordinate
 * system (x → right, y ↓ down, ~940 × 1660 units). Shared by the 3D model and
 * the static SVG fallback so both show the same anatomy:
 * enamel, dentin, pulp chamber, root canals, nerves & vessels, cementum,
 * periodontal ligament, gum (gingiva) and alveolar bone with marrow spaces.
 */
export type P = [number, number];

/** Outer surface of the tooth: crown (enamel) above the CEJ, roots (cementum) below. */
const OUTER_KEYS: P[] = [
  [700, 95], [760, 72], [840, 52], [920, 48], [985, 70], [1030, 125], [1046, 210], [1042, 300], [1028, 385], [1000, 455], [965, 515],
  [948, 600], [938, 750], [922, 920], [898, 1090], [862, 1260], [815, 1410], [772, 1505], [738, 1528], [708, 1510],
  [700, 1420], [712, 1250], [728, 1080], [730, 930], [712, 840], [690, 812],
  [668, 820], [648, 880], [632, 1000], [612, 1170], [586, 1340], [560, 1480], [536, 1528], [502, 1522], [478, 1470],
  [452, 1330], [428, 1160], [412, 980], [406, 800], [414, 640], [435, 515],
  [400, 455], [372, 385], [358, 300], [356, 210], [372, 125], [415, 70], [480, 48], [560, 52], [640, 72],
];

/** Pulp chamber with two pulp horns, continuing into the mesial and distal root canals. */
const PULP_KEYS: P[] = [
  [700, 452], [745, 432], [790, 402], [830, 384], [848, 404], [858, 452], [854, 540], [850, 640],
  [858, 760], [840, 1000], [806, 1260], [772, 1420], [747, 1506],
  [737, 1508], [742, 1420], [770, 1260], [800, 1000], [816, 770],
  [800, 700], [760, 672], [700, 666], [640, 672], [592, 696],
  [562, 780], [550, 1000], [541, 1340], [530, 1492],
  [519, 1508], [508, 1492], [500, 1340], [502, 1000], [508, 780],
  [522, 640], [538, 540], [546, 452], [562, 404], [590, 384], [630, 402], [665, 432],
];

/** Alveolar crest; the sides and bottom of the bone block are straight cuts. */
const BONE_CREST_KEYS: P[] = [
  [230, 720], [250, 668], [300, 640], [370, 622], [420, 612], [560, 604], [700, 606],
  [840, 604], [980, 612], [1030, 622], [1100, 640], [1150, 668], [1170, 720],
];

const GUM_KEYS: P[] = [
  [230, 715], [230, 610], [252, 560], [296, 500], [340, 452], [376, 418], [420, 440], [700, 470], [980, 440], [1024, 418],
  [1060, 452], [1104, 500], [1148, 560], [1170, 610], [1170, 715], [1120, 704], [1050, 684], [980, 668], [700, 662],
  [420, 668], [350, 684], [280, 704],
];

/** Centre lines of the root canals, from below the bone up to the pulp horns. */
const CANAL_L_KEYS: P[] = [[514, 1700], [516, 1600], [520, 1505], [523, 1340], [526, 1000], [534, 790], [548, 640], [562, 520], [580, 430]];
const CANAL_R_KEYS: P[] = [[748, 1700], [745, 1600], [742, 1507], [758, 1420], [788, 1260], [820, 1000], [838, 770], [834, 630], [822, 510], [826, 420]];

/** Cemento-enamel junction (plate y). */
export const CEJ_Y = 510;
/** Bone crest (plate y) — the ligament is drawn below this line. */
export const BONE_CREST_Y = 640;
/** Plate extents, for the SVG viewBox and texture mapping. */
export const VIEW = { x: 200, y: 20, w: 1000, h: 1700 };

// ─── Geometry helpers ─────────────────────────────────────────────

/** Uniform Catmull-Rom sampling. */
export function catmull(pts: P[], closed: boolean, seg = 8): P[] {
  const n = pts.length;
  const get = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const out: P[] = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

export function pointInPolygon([x, y]: P, poly: P[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Offsets a closed outline outward (positive d) or inward (negative d), then relaxes it. */
export function offsetClosed(pts: P[], d: (p: P) => number, relax = 2): P[] {
  const n = pts.length;
  const normal = (i: number): P => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    return [ty / l, -tx / l];
  };
  // Pick the sign that points outward.
  const n0 = normal(0);
  const sign = pointInPolygon([pts[0][0] + n0[0] * 2, pts[0][1] + n0[1] * 2], pts) ? -1 : 1;
  let out: P[] = pts.map((p, i) => {
    const nn = normal(i);
    const k = d(p) * sign;
    return [p[0] + nn[0] * k, p[1] + nn[1] * k];
  });
  for (let r = 0; r < relax; r++) {
    out = out.map((p, i) => {
      const a = out[(i - 1 + n) % n], b = out[(i + 1) % n];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  return out;
}

/** Keeps the part of a polygon with y ≥ y0 (Sutherland–Hodgman, one edge). */
export function clipBelow(poly: P[], y0: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ain = a[1] >= y0, bin = b[1] >= y0;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (y0 - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, y0]);
    }
  }
  return out;
}

/** Keeps the part of a polygon with y ≤ y0. */
export function clipAbove(poly: P[], y0: number): P[] {
  return clipBelow(poly.map(([x, y]) => [x, -y] as P), -y0).map(([x, y]) => [x, -y] as P);
}

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ─── The anatomy ──────────────────────────────────────────────────

export const OUTER = catmull(OUTER_KEYS, true, 8);
export const PULP = catmull(PULP_KEYS, true, 8);
export const BONE: P[] = [[230, 1600], ...catmull(BONE_CREST_KEYS, false, 8), [1170, 1600]];
export const GUM = catmull(GUM_KEYS, true, 8);
export const CANAL_L = catmull(CANAL_L_KEYS, false, 10);
export const CANAL_R = catmull(CANAL_R_KEYS, false, 10);

/** Enamel is thick over the cusps and thins to nothing at the neck; cementum is a thin root coat. */
const hardTissue = ([, y]: P) => {
  if (y > CEJ_Y + 30) return 13;
  if (y > CEJ_Y - 40) return 13 + ((CEJ_Y + 30 - y) / 70) * 10;
  return 23 + Math.min(1, (CEJ_Y - 40 - y) / 380) * 34;
};
export const DENTIN = offsetClosed(OUTER, (p) => -hardTissue(p), 3);
/** Crown part of the outline (enamel). */
export const CROWN = clipAbove(OUTER, CEJ_Y);
/** Periodontal ligament: a thin band around the roots, below the bone crest. */
export const LIGAMENT = clipBelow(offsetClosed(OUTER, () => 15, 2), BONE_CREST_Y);

/** Marrow spaces of the alveolar bone (trabecular pattern). */
export const MARROW: P[][] = (() => {
  const rand = rng(11);
  const keepOut = offsetClosed(OUTER, () => 42, 1);
  const placed: { c: P; r: number }[] = [];
  const nearCanal = (p: P) => p[1] > 1480 && (Math.abs(p[0] - 516) < 34 || Math.abs(p[0] - 746) < 34);
  for (let tries = 0; tries < 2600 && placed.length < 78; tries++) {
    const r = 12 + rand() * 26;
    const c: P = [250 + r + rand() * (900 - 2 * r), 650 + r + rand() * (930 - 2 * r)];
    const ring = Array.from({ length: 10 }, (_, i) => [c[0] + Math.cos((i / 10) * Math.PI * 2) * (r + 6), c[1] + Math.sin((i / 10) * Math.PI * 2) * (r + 6)] as P);
    if (!ring.every((q) => pointInPolygon(q, BONE) && !pointInPolygon(q, keepOut) && !nearCanal(q))) continue;
    if (placed.some((h) => dist(h.c, c) < h.r + r + 9)) continue;
    placed.push({ c, r });
  }
  return placed.map(({ c, r }) => {
    const rot = rand() * Math.PI, squash = 0.55 + rand() * 0.45;
    const keys = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      const rr = r * (0.72 + rand() * 0.38);
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr * squash;
      return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)] as P;
    });
    return catmull(keys, true, 4);
  });
})();

export type Vessel = { kind: "nerve" | "artery" | "vein"; points: P[]; radius: number };

/** Neurovascular bundle in each canal plus fine branches in the pulp chamber. */
export const VESSELS: Vessel[] = (() => {
  const out: Vessel[] = [];
  const bundle = (line: P[], phase: number) => {
    const n = line.length;
    const along = (i: number): P => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    };
    const strand = (offset: number, wiggle: number, freq: number) =>
      line.map((p, i) => {
        const nn = along(i);
        const narrowing = p[1] > 1380 ? Math.max(0.35, 1 - (p[1] - 1380) / 220) : 1;
        const o = (offset + Math.sin(i * freq + phase) * wiggle) * narrowing;
        return [p[0] + nn[0] * o, p[1] + nn[1] * o] as P;
      });
    out.push({ kind: "artery", points: strand(-8, 4, 0.16), radius: 4.2 });
    out.push({ kind: "vein", points: strand(8, 4, 0.13), radius: 4.6 });
    out.push({ kind: "nerve", points: strand(0, 2.5, 0.09), radius: 5 });
  };
  bundle(CANAL_L, 0);
  bundle(CANAL_R, 1.7);

  // Fine branching network in the chamber.
  const rand = rng(5);
  const inner = offsetClosed(PULP, () => -9, 1);
  const kinds: Vessel["kind"][] = ["artery", "vein", "artery", "vein", "nerve"];
  for (const line of [CANAL_L, CANAL_R]) {
    const starts = line.filter(([, y]) => y > 470 && y < 700);
    for (let b = 0; b < 9; b++) {
      const s = starts[Math.floor(rand() * starts.length)];
      const pts: P[] = [s];
      let ang = -Math.PI / 2 + (rand() - 0.5) * 1.4;
      for (let k = 0; k < 7; k++) {
        ang += (rand() - 0.5) * 0.7;
        const last = pts[pts.length - 1];
        const next: P = [last[0] + Math.cos(ang) * 22, last[1] + Math.sin(ang) * 22];
        if (!pointInPolygon(next, inner) || next[1] > 690) break;
        pts.push(next);
      }
      if (pts.length >= 3) out.push({ kind: kinds[b % kinds.length], points: catmull(pts, false, 4), radius: 1.8 + rand() * 0.8 });
    }
  }
  return out;
})();

/** Where labels point (plate coords) and where their pill sits. */
export type LabelSpec = { key: string; title: string; text: string; at: P; side: "left" | "right"; group: 0 | 1 | 2 };
export const LABELS: LabelSpec[] = [
  { key: "crown", title: "Crown", text: "The part of the tooth you can see", at: [370, 250], side: "left", group: 0 },
  { key: "enamel", title: "Enamel", text: "The hardest tissue in the body — protects the crown", at: [1022, 170], side: "right", group: 0 },
  { key: "dentin", title: "Dentin", text: "Supports the enamel; sensitive when exposed", at: [940, 300], side: "right", group: 0 },
  { key: "gum", title: "Gum (gingiva)", text: "Seals and protects the neck of the tooth", at: [1110, 540], side: "right", group: 0 },
  { key: "pulp", title: "Pulp", text: "Living tissue at the centre of the tooth", at: [842, 430], side: "right", group: 1 },
  { key: "canal", title: "Root canal", text: "Channel that carries the pulp through the root", at: [810, 1080], side: "right", group: 1 },
  { key: "cementum", title: "Cementum", text: "Thin layer covering the root", at: [874, 1180], side: "right", group: 1 },
  { key: "ligament", title: "Periodontal ligament", text: "Fibres that attach the root to the bone", at: [924, 985], side: "right", group: 1 },
  { key: "root", title: "Root", text: "Anchors the tooth in the jaw", at: [430, 1060], side: "left", group: 1 },
  { key: "bone", title: "Bone", text: "Alveolar bone of the jaw", at: [1110, 870], side: "right", group: 2 },
  { key: "vessels", title: "Blood vessels", text: "Bring blood supply to the pulp", at: [782, 1300], side: "right", group: 2 },
  { key: "nerve", title: "Nerve", text: "Carries sensation — the reason a tooth can ache", at: [757, 1430], side: "right", group: 2 },
];

/** SVG path for a polyline. */
export const svgPath = (pts: P[], closed = true) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + (closed ? "Z" : "");
