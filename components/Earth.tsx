'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { EARTH_RADIUS } from '@/lib/astronomy';

interface EarthProps {
  rotationY: number;
}

export function Earth({ rotationY }: EarthProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  
  const [colorMap, bumpMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    'https://unpkg.com/three-globe/example/img/earth-topology.png'
  ]);

  useFrame(() => {
    if (earthRef.current) {
      // Apply the rotation from our astronomy model
      // We add an offset so the texture aligns correctly with the sun
      earthRef.current.rotation.y = rotationY + Math.PI;
    }
  });

  return (
    <mesh ref={earthRef} castShadow receiveShadow>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <meshStandardMaterial 
        map={colorMap} 
        bumpMap={bumpMap}
        bumpScale={0.05}
        roughness={0.6}
        metalness={0.1}
      />
    </mesh>
  );
}
