import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BONE, CEJ_Y, CROWN, DENTIN, GUM, LIGAMENT, MARROW, OUTER, PULP, VESSELS, VIEW, pointInPolygon, type P } from "./toothAnatomy";

/**
 * 3D anatomical block model: the plate outlines are extruded into a sectioned
 * specimen (like a dental-school model). The front face is the cut plane that
 * shows the inside of the tooth; the tooth body, gum and bone have real depth.
 */
export const UNIT = 300; // plate units per world unit
const CX = 700, CY = 840;
export const toWorld = ([x, y]: P, z = 0) => new THREE.Vector3((x - CX) / UNIT, (CY - y) / UNIT, z);
const v2 = ([x, y]: P) => new THREE.Vector2((x - CX) / UNIT, (CY - y) / UNIT);

/** z of each layer's front face (the cut plane). */
export const Z = { marrow: -0.12, bone: 0, gum: 0.035, ligament: 0.05, tooth: 0.06, dentin: 0.072, pulp: 0.084, vessel: 0.096 };

export type PartKey = "bone" | "marrow" | "gum" | "ligament" | "tooth" | "dentin" | "pulp" | "nerve" | "artery" | "vein";
export type ToothModel = Record<PartKey, THREE.BufferGeometry[]>;

function shape(pts: P[], holes: P[][] = []) {
  const s = new THREE.Shape(pts.map(v2));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(v2)));
  return s;
}

function slab(s: THREE.Shape, front: number, depth: number, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 1,
    steps: 1,
  });
  g.translate(0, 0, front - depth - bevel);
  return g;
}

/**
 * The tooth body: the outline extruded backwards, with the crown rounded off
 * behind the cut so the visible part above the gum reads as a real crown,
 * plus a flat front cap that is the section face.
 */
function toothBody() {
  const depth = 0.95;
  const s = shape(OUTER);
  let body: THREE.BufferGeometry = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, steps: 14, curveSegments: 1 });
  body.translate(0, 0, Z.tooth - depth);
  body.deleteAttribute("normal");
  body.deleteAttribute("uv");
  body = mergeVertices(body, 1e-4);
  const pos = body.getAttribute("position");
  const cx = 0, cyPlate = 640, cy = (CY - cyPlate) / UNIT;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (CY - y * UNIT > cyPlate) continue; // below the gum line: hidden in gum and bone
    const dz = THREE.MathUtils.clamp((Z.tooth - pos.getZ(i)) / depth, 0, 1);
    const f = Math.sqrt(Math.max(0.04, 1 - dz * dz));
    pos.setX(i, cx + (pos.getX(i) - cx) * f);
    pos.setY(i, cy + (y - cy) * (0.35 + 0.65 * f));
  }
  body.computeVertexNormals();
  const cap = new THREE.ShapeGeometry(s, 1);
  cap.translate(0, 0, Z.tooth + 0.0005);
  cap.deleteAttribute("uv");
  const merged = mergeGeometries([body, cap]);
  paintTooth(merged);
  return merged;
}

function mergeGeometries(list: THREE.BufferGeometry[]) {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = parts.reduce((n, g) => n + g.getAttribute("position").count, 0);
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3);
  let o = 0;
  for (const g of parts) {
    position.set(g.getAttribute("position").array as Float32Array, o * 3);
    normal.set(g.getAttribute("normal").array as Float32Array, o * 3);
    o += g.getAttribute("position").count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(position, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  return out;
}

/** Enamel colour above the neck, cementum below, blended across the cemento-enamel junction. */
function paintTooth(g: THREE.BufferGeometry) {
  const pos = g.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const enamel = new THREE.Color("#FBF8F1"), cementum = new THREE.Color("#E9DFC2"), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const plateY = CY - pos.getY(i) * UNIT;
    const t = THREE.MathUtils.smoothstep(plateY, CEJ_Y - 50, CEJ_Y + 10);
    c.copy(enamel).lerp(cementum, t);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

export function buildTooth(): ToothModel {
  const bone = slab(shape(BONE, MARROW), Z.bone, 1.05, 0.015);
  const marrow = slab(shape(BONE), Z.marrow, 0.9);
  const gum = slab(shape(GUM), Z.gum, 1.1, 0.03);
  const ligament = slab(shape(LIGAMENT), Z.ligament, 0.02);
  const tooth = toothBody();
  const dentin = slab(shape(DENTIN), Z.dentin, 0.01);
  const pulp = slab(shape(PULP), Z.pulp, 0.01);

  const tubes: Record<"nerve" | "artery" | "vein", THREE.BufferGeometry[]> = { nerve: [], artery: [], vein: [] };
  for (const v of VESSELS) {
    const curve = new THREE.CatmullRomCurve3(v.points.map((p) => toWorld(p, Z.vessel)));
    const segs = Math.max(8, Math.round(v.points.length * 2));
    tubes[v.kind].push(new THREE.TubeGeometry(curve, segs, v.radius / UNIT, 8, false));
  }
  return { bone: [bone], marrow: [marrow], gum: [gum], ligament: [ligament], tooth: [tooth], dentin: [dentin], pulp: [pulp], ...tubes };
}

/** Which tissue a point on the tooth body belongs to (for hover). */
export function toothPartAt(local: THREE.Vector3): string {
  const p: P = [local.x * UNIT + CX, CY - local.y * UNIT];
  if (pointInPolygon(p, PULP)) return "pulp";
  if (local.z > Z.tooth - 0.01 && pointInPolygon(p, DENTIN)) return "dentin";
  if (pointInPolygon(p, CROWN) || p[1] < CEJ_Y) return "enamel";
  return "cementum";
}

/**
 * Dentin texture: fine dentinal tubules running from the pulp outward, as in
 * anatomical illustrations. Mapped with the extrusion's world-space UVs.
 */
export function dentinTexture() {
  const W = 1024, H = Math.round((W * VIEW.h) / VIEW.w);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const sx = W / VIEW.w;
  const tx = (p: P): [number, number] => [(p[0] - VIEW.x) * sx, (p[1] - VIEW.y) * sx];
  const grad = ctx.createRadialGradient(W / 2, H * 0.3, 20, W / 2, H * 0.4, H * 0.6);
  grad.addColorStop(0, "#F4DCA4");
  grad.addColorStop(1, "#E2BE7C");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(168,124,60,0.3)";
  ctx.lineWidth = 1.1;
  const pulpDense = PULP;
  for (let i = 0; i < DENTIN.length; i += 1) {
    const a = DENTIN[i];
    let best = pulpDense[0], bd = Infinity;
    for (const b of pulpDense) {
      const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
      if (d < bd) { bd = d; best = b; }
    }
    const [x1, y1] = tx(a), [x2, y2] = tx(best);
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.08, my = (y1 + y2) / 2 - (x2 - x1) * 0.08;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // Extrude caps use world x/y as UVs: map the plate rectangle onto [0,1].
  const minX = (VIEW.x - CX) / UNIT, minY = (CY - (VIEW.y + VIEW.h)) / UNIT;
  const w = VIEW.w / UNIT, h = VIEW.h / UNIT;
  tex.repeat.set(1 / w, 1 / h);
  tex.offset.set(-minX / w, -minY / h);
  return tex;
}

/** Bounds of the specimen in world units (for camera fitting). */
export const MODEL_BOUNDS = {
  halfW: (1170 - 230) / 2 / UNIT,
  top: (CY - 48) / UNIT,
  bottom: (CY - 1700) / UNIT,
};
