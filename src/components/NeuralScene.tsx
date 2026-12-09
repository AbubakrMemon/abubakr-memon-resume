import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, Float } from "@react-three/drei";
import * as THREE from "three";

function Network() {
  const group = useRef<THREE.Group>(null);
  const points = Array.from({ length: 30 }, (_, i) => {
    const t = i * 2.399;
    const r = 0.65 + (i % 7) * 0.14;
    return new THREE.Vector3(Math.cos(t) * r, Math.sin(t * 1.3) * r * 0.65, Math.sin(t) * r);
  });
  useFrame(({ pointer }, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.08;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, pointer.y * 0.17, 3, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, -pointer.x * 0.13, 3, delta);
  });
  return <group ref={group}>
    {points.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[i % 5 === 0 ? 0.045 : 0.025, 12, 12]} /><meshBasicMaterial color={i % 6 === 0 ? "#8ce8ff" : "#38bdf8"} /></mesh>)}
    {points.map((p, i) => <Line key={`l${i}`} points={[p, points[(i + 1) % points.length], points[(i + 5) % points.length]]} color="#2878a5" transparent opacity={0.45} lineWidth={0.8} />)}
    <mesh><icosahedronGeometry args={[0.35, 2]} /><meshBasicMaterial color="#2878a5" wireframe transparent opacity={0.18} /></mesh>
  </group>;
}
export default function NeuralScene() {
  const disabledEvents = () => ({
    enabled: false,
    priority: 1,
    compute: () => {},
    connected: undefined,
    handlers: {},
    connect: () => {},
    disconnect: () => {},
  });

  return <div className="scene-canvas" aria-hidden="true"><Canvas events={disabledEvents} dpr={[1, 1.5]} camera={{ position: [0, 0, 4.4], fov: 42 }}><ambientLight intensity={0.6} /><Float speed={0.7} rotationIntensity={0.08} floatIntensity={0.18}><Network /></Float></Canvas></div>;
}
