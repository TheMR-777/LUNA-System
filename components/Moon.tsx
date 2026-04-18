'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { MOON_RADIUS } from '@/lib/astronomy';

interface MoonProps {
  position: [number, number, number];
  rotationY: number;
  onPointerDown?: (e: any) => void;
  onPointerOver?: (e: any) => void;
  onPointerOut?: (e: any) => void;
}

export function Moon({ position, rotationY, onPointerDown, onPointerOver, onPointerOut }: MoonProps) {
  const moonRef = useRef<THREE.Mesh>(null);
  
  const [colorMap] = useTexture([
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg'
  ]);

  useFrame(() => {
    if (moonRef.current) {
      moonRef.current.position.set(...position);
      moonRef.current.rotation.y = rotationY;
    }
  });

  return (
    <mesh 
      ref={moonRef} 
      castShadow 
      receiveShadow
      onPointerDown={onPointerDown}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      <sphereGeometry args={[MOON_RADIUS, 32, 32]} />
      <meshStandardMaterial 
        map={colorMap} 
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}
