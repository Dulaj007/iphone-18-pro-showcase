import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const BLADES = 6;

/** Distance of the blade edges from the center. The opening shrinks as 1 / f. */
const openingFor = (f: number) => (0.88 * 1.48) / f;

/**
 * One blade: straight on the inside, round on the outside, so it stays hidden
 * under the ring when the aperture is wide open.
 */
function createBlade() {
  const shape = new THREE.Shape();
  const steps = 24;
  const half = (x: number) => Math.sqrt(1.62 ** 2 - (x + 0.95) ** 2);
  shape.moveTo(0, -half(0));
  for (let i = 0; i <= steps; i++) shape.lineTo((0.66 * i) / steps, -half((0.66 * i) / steps));
  for (let i = steps; i >= 0; i--) shape.lineTo((0.66 * i) / steps, half((0.66 * i) / steps));
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2,
  });
}

/** Lens ring with a round hole. */
function createRing(inner: number, outer: number, depth: number) {
  const shape = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2, false);
  shape.holes.push(new THREE.Path().absarc(0, 0, inner, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 96, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4,
  });
}

/** Working model of the six-blade variable aperture. */
export default function Aperture({ f, color }: { f: number; color: string }) {
  const blades = useRef<THREE.Group>(null);
  const opening = useRef(openingFor(f));
  const requestRender = useThree((state) => state.invalidate);

  // The canvas only renders on demand, so a new f-number has to ask for a frame
  useEffect(() => requestRender(), [f, requestRender]);

  const geometry = useMemo(
    () => ({ blade: createBlade(), ring: createRing(1, 1.68, 0.2), rim: createRing(1.7, 1.86, 0.34) }),
    []
  );
  useEffect(() => () => Object.values(geometry).forEach((g) => g.dispose()), [geometry]);

  useFrame(({ invalidate }, delta) => {
    const target = openingFor(f);
    opening.current = THREE.MathUtils.damp(opening.current, target, 7, Math.min(delta, 0.05));
    if (Math.abs(opening.current - target) > 0.0005) invalidate();

    blades.current?.children.forEach((blade, i) => {
      // The blades swing a little while they slide, like the real rotor
      const angle = (i / BLADES) * Math.PI * 2 + (1 - opening.current) * 0.9;
      blade.position.set(Math.cos(angle) * opening.current, Math.sin(angle) * opening.current, i * 0.018);
      blade.rotation.z = angle;
    });
  });

  return (
    <group>
      <mesh geometry={geometry.rim} position={[0, 0, -0.12]}>
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh geometry={geometry.ring} position={[0, 0, 0.16]}>
        <meshStandardMaterial color="#101114" metalness={0.6} roughness={0.35} />
      </mesh>
      <group ref={blades}>
        {Array.from({ length: BLADES }, (_, i) => (
          <mesh key={i} geometry={geometry.blade}>
            <meshStandardMaterial color="#7b7e88" metalness={0.75} roughness={0.42} />
          </mesh>
        ))}
      </group>
      {/* Coated glass behind the blades */}
      <mesh position={[0, 0, -0.62]} scale={[1.25, 1.25, 0.45]}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshPhysicalMaterial
          color="#150f2b" metalness={0.2} roughness={0.06} clearcoat={1}
          iridescence={1} iridescenceIOR={1.7} emissive="#1c1450" emissiveIntensity={0.25} envMapIntensity={0.55}
        />
      </mesh>
    </group>
  );
}
