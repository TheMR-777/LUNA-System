'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SunProps {
  position: [number, number, number];
}

export function Sun({ position }: SunProps) {
  const sunRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    if (sunRef.current) {
      sunRef.current.position.set(...position);
    }
    if (lightRef.current) {
      lightRef.current.position.set(...position);
    }
  });

  return (
    <>
      <mesh ref={sunRef}>
        <sphereGeometry args={[5, 32, 32]} />
        <meshBasicMaterial color="#ffd600" />
      </mesh>
      <directionalLight 
        ref={lightRef}
        castShadow 
        intensity={2} 
        shadow-mapSize={[2048, 2048]}
      />
    </>
  );
}
