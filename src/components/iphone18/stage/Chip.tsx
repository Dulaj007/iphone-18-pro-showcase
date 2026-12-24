import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

/** Chip lid with its name, drawn on a canvas. */
function createLabel() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const base = ctx.createLinearGradient(0, 0, 512, 512);
  base.addColorStop(0, "#34363d");
  base.addColorStop(1, "#121317");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#f4f4f6";
  ctx.textAlign = "center";
  ctx.font = "700 150px system-ui, sans-serif";
  ctx.fillText("A20", 256, 265);
  ctx.font = "600 84px system-ui, sans-serif";
  ctx.fillText("Pro", 256, 365);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Exploded view of the A20 Pro package. The silicon die sits beside the memory,
 * so the vapor chamber can touch the die directly. `spread` goes from 0 to 1.
 */
export default function Chip({ spread, color }: { spread: number; color: string }) {
  const label = useMemo(createLabel, []);
  useEffect(() => () => label.dispose(), [label]);

  return (
    <group>
      {/* Vapor chamber */}
      <group position={[0, 0.25 + spread * 0.95, 0]}>
        <RoundedBox args={[3.1, 0.09, 2.2]} radius={0.04}>
          <meshStandardMaterial color="#c98a62" metalness={0.9} roughness={0.32} />
        </RoundedBox>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-1.28 + i * 0.32, 0.05, 0]}>
            <boxGeometry args={[0.1, 0.03, 1.8]} />
            <meshStandardMaterial color="#e0a880" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Silicon die */}
      <group position={[-0.55, 0.1 + spread * 0.12, 0]}>
        <RoundedBox args={[1.35, 0.14, 1.35]} radius={0.03}>
          <meshStandardMaterial color="#1b1c20" metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.074, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.27, 1.27]} />
          <meshStandardMaterial map={label} metalness={0.35} roughness={0.4} />
        </mesh>
      </group>

      {/* Memory, side by side with the die */}
      {[-0.36, 0.36].map((z) => (
        <RoundedBox key={z} args={[0.72, 0.12, 0.62]} radius={0.03} position={[0.72, 0.1 + spread * 0.12, z]}>
          <meshStandardMaterial color="#2b2d33" metalness={0.4} roughness={0.45} />
        </RoundedBox>
      ))}

      {/* Package and its contacts */}
      <group position={[0, -spread * 0.45, 0]}>
        <RoundedBox args={[2.7, 0.1, 1.75]} radius={0.04}>
          <meshStandardMaterial color={color} metalness={0.55} roughness={0.4} />
        </RoundedBox>
        {Array.from({ length: 14 }, (_, i) =>
          [-0.8, 0.8].map((z) => (
            <mesh key={`${i}${z}`} position={[-1.2 + i * 0.185, 0.055, z]}>
              <boxGeometry args={[0.09, 0.02, 0.07]} />
              <meshStandardMaterial color="#e3c27a" metalness={1} roughness={0.25} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
}
