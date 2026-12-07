"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { LABELS } from "./toothAnatomy";
import { MODEL_BOUNDS, Z, buildTooth, dentinTexture, toWorld, toothPartAt, type PartKey } from "./toothGeometry";

const ramp = (a: number, b: number, x: number) => THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Camera journey: [progress, target x, target y, zoom (1 = whole specimen), model yaw]. */
const KEYS: [number, number, number, number, number][] = [
  [0.0, 0.0, 0.02, 1.0, -0.62],
  [0.12, 0.0, 0.02, 1.0, -0.42],
  [0.28, 0.42, 1.62, 0.56, -0.08],
  [0.44, 0.42, 1.62, 0.56, -0.04],
  [0.56, 0.42, -0.3, 0.64, 0.1],
  [0.68, 0.42, -0.3, 0.64, 0.06],
  [0.8, 0.38, -1.6, 0.58, -0.06],
  [0.88, 0.38, -1.6, 0.58, -0.04],
  [0.98, 0.3, -0.11, 1.0, 0.0],
  [1.0, 0.3, -0.11, 1.0, 0.0],
];

function sample(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = smooth(ramp(a[0], b[0], p));
  return { tx: a[1] + (b[1] - a[1]) * t, ty: a[2] + (b[2] - a[2]) * t, zoom: a[3] + (b[3] - a[3]) * t, yaw: a[4] + (b[4] - a[4]) * t };
}

/** Which label group is shown at a given progress (−1 = none, 3 = all). */
function labelGroup(p: number) {
  if (p >= 0.24 && p < 0.46) return 0;
  if (p >= 0.49 && p < 0.7) return 1;
  if (p >= 0.73 && p < 0.9) return 2;
  if (p >= 0.95) return 3;
  return -1;
}

const INFO: Record<string, { title: string; text: string }> = Object.fromEntries(LABELS.map((l) => [l.key, { title: l.title, text: l.text }]));
INFO.tooth = INFO.enamel;
INFO.marrow = { title: "Bone marrow spaces", text: "Spongy inner structure of the jaw bone" };
INFO.artery = INFO.vessels;
INFO.vein = INFO.vessels;

function useMaterials() {
  return useMemo(() => {
    const dentinMap = dentinTexture();
    const m: Record<PartKey, THREE.Material> = {
      bone: new THREE.MeshStandardMaterial({ color: "#F0E2C6", roughness: 0.92 }),
      marrow: new THREE.MeshStandardMaterial({ color: "#CDA97C", roughness: 0.95 }),
      gum: new THREE.MeshPhysicalMaterial({ color: "#D9787F", roughness: 0.5, sheen: 0.7, sheenColor: new THREE.Color("#FFD0CC"), clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      ligament: new THREE.MeshStandardMaterial({ color: "#BF5157", roughness: 0.7 }),
      tooth: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.18, sheen: 0.2, sheenColor: new THREE.Color("#FFFFFF") }),
      dentin: new THREE.MeshStandardMaterial({ map: dentinMap, roughness: 0.62 }),
      pulp: new THREE.MeshPhysicalMaterial({ color: "#D9837C", roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color("#FFC1B8") }),
      nerve: new THREE.MeshStandardMaterial({ color: "#F0BE2C", roughness: 0.35, emissive: new THREE.Color("#7A5400"), emissiveIntensity: 0.25 }),
      artery: new THREE.MeshStandardMaterial({ color: "#C9323A", roughness: 0.35, emissive: new THREE.Color("#4A0508"), emissiveIntensity: 0.25 }),
      vein: new THREE.MeshStandardMaterial({ color: "#3C6FB6", roughness: 0.35, emissive: new THREE.Color("#0A1C3A"), emissiveIntensity: 0.25 }),
    };
    return m;
  }, []);
}


type Props = {
  progress: RefObject<number>;
  pointer: RefObject<{ x: number; y: number }>;
  onHover: (k: string | null) => void;
  labelEls: RefObject<Record<string, { pill: HTMLDivElement | null; line: SVGLineElement | null; dot: SVGCircleElement | null }>>;
};

function Specimen({ progress, pointer, onHover, labelEls }: Props) {
  const parts = useMemo(() => buildTooth(), []);
  const materials = useMaterials();
  const group = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  const target = useRef(new THREE.Vector3());
  const { camera, size } = useThree();
  const narrow = size.width / Math.max(1, size.height) < 0.8;
  const zLabel = Z.vessel + 0.02;
  const geometryOfLabels = useMemo(
    () => LABELS.map((l) => ({
      ...l,
      anchor: toWorld(l.at, zLabel),
      end: toWorld([l.side === "right" ? (narrow ? 1185 : 1235) : narrow ? 215 : 165, l.at[1]], zLabel),
    })),
    [narrow, zLabel],
  );
  const scratch = useMemo(() => new THREE.Vector3(), []);
  const project = (v: THREE.Vector3, cam: THREE.Camera) => {
    scratch.copy(v);
    group.current!.localToWorld(scratch).project(cam);
    return [((scratch.x + 1) / 2) * size.width, ((1 - scratch.y) / 2) * size.height] as const;
  };

  useEffect(() => () => {
    Object.values(materials).forEach((m) => { (m as THREE.MeshStandardMaterial).map?.dispose(); m.dispose(); });
    Object.values(parts).flat().forEach((g) => g.dispose());
  }, [materials, parts]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const p = progress.current ?? 0;
    const t = state.clock.elapsedTime;
    if (born.current === null) born.current = t;
    const intro = 1 - Math.pow(1 - ramp(0, 1.8, t - born.current), 3);
    const k = sample(p);

    // Model: entrance, gentle float, yaw from the journey plus a little pointer parallax.
    const px = pointer.current?.x ?? 0, py = pointer.current?.y ?? 0;
    const calm = 1 - ramp(0.15, 0.3, p) * 0.7;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, k.yaw + px * 0.22 * calm + (1 - intro) * -0.9 + Math.sin(t * 0.35) * 0.05 * calm, 0.08);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.06 - py * 0.08 * calm, 0.06);
    g.position.y = Math.sin(t * 0.8) * 0.04 * calm - (1 - intro) * 0.6;
    g.scale.setScalar(0.86 + intro * 0.14);

    // Camera: fit the whole specimen (with label room) at zoom 1, whatever the canvas shape.
    const cam = camera as THREE.PerspectiveCamera;
    const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const aspect = size.width / Math.max(1, size.height);
    const halfH = (MODEL_BOUNDS.top - MODEL_BOUNDS.bottom) / 2 + (narrow ? 0.3 : 0.55);
    const halfW = narrow ? MODEL_BOUNDS.halfW + 0.35 : MODEL_BOUNDS.halfW + 1.25;
    const rest = Math.max(halfH / tanV, halfW / (tanV * aspect));
    const dist = rest * (narrow ? 0.3 + k.zoom * 0.7 : k.zoom);
    const tx = size.width >= 1000 ? k.tx : k.tx * 0.4;
    // Phones: keep the focus in the upper part of the screen, above the caption card.
    const ty = narrow ? k.ty - (1 - k.zoom) * 1.1 : k.ty;
    target.current.lerp(new THREE.Vector3(tx, ty, 0), 0.12);
    cam.position.set(target.current.x + 0.35 * (1 - ramp(0.1, 0.3, p)), target.current.y + 0.15, dist);
    cam.lookAt(target.current);
    // Desktop: the canvas spans the full hero; shift the projection so the specimen sits to the right of the copy.
    if (size.width >= 1000) {
      const shift = size.width * THREE.MathUtils.lerp(0.22, 0.24, smooth(ramp(0.08, 0.26, p)));
      cam.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height);
    } else if (cam.view?.enabled) cam.clearViewOffset();

    // Gentle pulse in the neurovascular bundle while it is the focus.
    const focus = ramp(0.7, 0.78, p) * (1 - ramp(0.88, 0.94, p));
    const pulse = 0.25 + focus * (0.35 + Math.sin(t * 3) * 0.2);
    (materials.nerve as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
    (materials.artery as THREE.MeshStandardMaterial).emissiveIntensity = pulse;

    // Labels for the current stage.
    const grp = labelGroup(p);
    g.updateMatrixWorld();
    for (const l of geometryOfLabels) {
      const r = labelEls.current?.[l.key];
      if (!r?.pill) continue;
      const on = (grp === 3 && !narrow) || grp === l.group;
      r.pill.dataset.on = on ? "1" : "0";
      const leader = r.line?.parentNode as SVGGElement | null;
      if (leader) leader.style.opacity = on ? "1" : "0";
      if (!on && r.pill.dataset.seen !== "1") continue;
      r.pill.dataset.seen = "1";
      const [ax, ay] = project(l.anchor, cam);
      let [ex] = project(l.end, cam);
      const w = r.pill.offsetWidth || 90;
      // Keep the pill on screen, and keep the leader at least a little long.
      let side = l.side;
      // Flip to the other side when there is no room on screen.
      if (side === "right" && ax + 28 + w > size.width - 8) { side = "left"; ex = ax - 28; }
      else if (side === "left" && ax - 28 - w < 8) { side = "right"; ex = ax + 28; }
      if (side === "right") ex = Math.max(ax + 28, Math.min(ex, size.width - w - 14));
      else ex = Math.min(ax - 28, Math.max(ex, w + 14));
      r.pill.style.paddingLeft = side === "right" ? "6px" : "0";
      r.pill.style.paddingRight = side === "left" ? "6px" : "0";
      r.pill.style.transform = `translate3d(${ex.toFixed(1)}px, ${ay.toFixed(1)}px, 0) translate(${side === "right" ? "0" : "-100%"}, -50%)`;
      r.line?.setAttribute("x1", ax.toFixed(1)); r.line?.setAttribute("y1", ay.toFixed(1));
      r.line?.setAttribute("x2", ex.toFixed(1)); r.line?.setAttribute("y2", ay.toFixed(1));
      r.dot?.setAttribute("cx", ax.toFixed(1)); r.dot?.setAttribute("cy", ay.toFixed(1));
    }
  });

  const hover = (key: PartKey) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (key === "tooth" && group.current) onHover(toothPartAt(group.current.worldToLocal(e.point.clone())));
    else onHover(key);
  };

  const order: PartKey[] = ["marrow", "bone", "gum", "ligament", "tooth", "dentin", "pulp", "artery", "vein", "nerve"];
  return (
    <group ref={group}>
      {order.map((k) =>
        parts[k].map((geo, j) => (
          <mesh key={`${k}-${j}`} geometry={geo} material={materials[k]} castShadow={k === "tooth"} onPointerOver={hover(k)} onPointerOut={() => onHover(null)} />
        )),
      )}
    </group>
  );
}

export default function ToothScene({ progress, onReady }: { progress: RefObject<number>; onReady?: () => void }) {
  const pointer = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const labelEls = useRef<Record<string, { pill: HTMLDivElement | null; line: SVGLineElement | null; dot: SVGCircleElement | null }>>({});
  const slot = (k: string) => (labelEls.current[k] ??= { pill: null, line: null, dot: null });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const info = hovered ? INFO[hovered] : null;

  return (
    <div className="absolute inset-0" style={{ cursor: info ? "help" : "default" }}>
      <Canvas
        dpr={[1, 1.75]}
        shadows
        camera={{ position: [0, 0, 14], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          onReady?.();
        }}
        aria-label="Interactive 3D cross-section of a molar tooth showing enamel, dentin, pulp, root canals, nerves and blood vessels, cementum, periodontal ligament, gum and jaw bone"
        role="img"
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 7]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-6, 2, 2]} intensity={0.55} color="#9CC2BC" />
        <directionalLight position={[2, -3, 4]} intensity={0.35} color="#F3DDBE" />
        <Suspense fallback={null}>
          {/* Local light-formers instead of a downloaded HDRI: no external requests. */}
          <Environment resolution={128} environmentIntensity={0.45}>
            <Lightformer intensity={2} position={[0, 4, 4]} scale={[8, 4, 1]} />
            <Lightformer intensity={1} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#9CC2BC" />
            <Lightformer intensity={0.9} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#E8D2AE" />
          </Environment>
          <Specimen progress={progress} pointer={pointer} onHover={setHovered} labelEls={labelEls} />
          <ContactShadows position={[0, MODEL_BOUNDS.bottom - 0.05, 0]} opacity={0.2} scale={8} blur={2.6} far={3} color="#183448" />
        </Suspense>
      </Canvas>
      {/* Anatomy labels: plain DOM/SVG, positioned each frame from the 3D anchors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg className="absolute inset-0 size-full">
          {LABELS.map((l) => (
            <g key={l.key} data-label={l.key} className="opacity-0 transition-opacity duration-500">
              <line ref={(el) => { slot(l.key).line = el; }} stroke="#183448" strokeOpacity="0.7" strokeWidth="1" />
              <circle ref={(el) => { slot(l.key).dot = el; }} r="3.5" fill="#183448" stroke="#fff" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
        {LABELS.map((l) => (
          <div
            key={l.key}
            ref={(el) => { slot(l.key).pill = el; }}
            data-on="0"
            className={`absolute left-0 top-0 whitespace-nowrap opacity-0 transition-opacity duration-500 will-change-transform data-[on='1']:opacity-100`}
          >
            <span className="rounded-full border border-navy/10 bg-white/90 px-2.5 py-1 text-[10px] font-medium text-navy shadow-sm backdrop-blur md:px-3 md:text-xs">
              {l.title}
            </span>
          </div>
        ))}
      </div>
      {info && (
        <div className="pointer-events-none absolute bottom-6 right-6 max-w-[16rem] rounded-2xl bg-white/90 px-4 py-3 text-sm text-navy shadow-[var(--shadow-soft)] backdrop-blur">
          <strong className="font-display">{info.title}</strong>
          <span className="mt-0.5 block text-navy/60">{info.text}</span>
        </div>
      )}
    </div>
  );
}
