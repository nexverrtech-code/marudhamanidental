import { BONE, CROWN, DENTIN, GUM, LIGAMENT, MARROW, OUTER, PULP, VESSELS, VIEW, svgPath } from "./toothAnatomy";

const VESSEL_COLOR = { nerve: "#E9B92C", artery: "#C7343A", vein: "#3E73B8" } as const;

/** Static anatomical cross-section — shown before the 3D model loads, and for reduced motion / low-power devices. */
export function ToothFallback({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className={className} role="img" aria-label="Cross-section of a molar tooth showing enamel, dentin, pulp, root canals, nerves and blood vessels, cementum, ligament, gum and bone">
      <defs>
        <linearGradient id="tf-enamel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EEE9DD" />
        </linearGradient>
        <linearGradient id="tf-gum" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E59A9C" />
          <stop offset="1" stopColor="#C9686F" />
        </linearGradient>
        <radialGradient id="tf-dentin" cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#F8EAC6" />
          <stop offset="1" stopColor="#EBD39F" />
        </radialGradient>
      </defs>
      <path d={svgPath(BONE)} fill="#F1E4CB" stroke="#D9C3A0" strokeWidth="2" />
      {MARROW.map((m, i) => <path key={i} d={svgPath(m)} fill="#D9BC95" stroke="#B9976C" strokeWidth="2" />)}
      <path d={svgPath(GUM)} fill="url(#tf-gum)" />
      <path d={svgPath(LIGAMENT)} fill="#C25A5E" />
      <path d={svgPath(OUTER)} fill="#EDE6CC" stroke="#9C8A6A" strokeWidth="2" />
      <path d={svgPath(CROWN)} fill="url(#tf-enamel)" />
      <path d={svgPath(DENTIN)} fill="url(#tf-dentin)" stroke="#D8BC86" strokeWidth="1.5" />
      <path d={svgPath(PULP)} fill="#DB8A82" stroke="#B9635E" strokeWidth="2" />
      {VESSELS.map((v, i) => (
        <path key={i} d={svgPath(v.points, false)} fill="none" stroke={VESSEL_COLOR[v.kind]} strokeWidth={v.radius * 1.7} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
