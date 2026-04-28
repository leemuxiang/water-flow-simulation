import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FlowAreaProps {
  width?: number;
  height?: number;
  direction?: 'X' | '-X' | 'Z' | '-Z';
  speed?: number;
  color?: string;
  density?: number;
}

export const FlowArea: React.FC<FlowAreaProps> = ({
  width = 10,
  height = 6,
  direction = 'X',
  speed = 1,
  color = '#3b82f6',
  density = 1,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Create a procedural arrow texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Clear
      ctx.clearRect(0, 0, 128, 128);
      
      // Draw a wide chevron that spans the full "width" of the texture
      ctx.strokeStyle = 'white'; 
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      ctx.beginPath();
      // Points towards the right (X direction in local texture space)
      ctx.moveTo(20, 10);
      ctx.lineTo(100, 64);
      ctx.lineTo(20, 118);
      ctx.stroke();
    }
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    
    return tex;
  }, []);

  // Update repetition based on dimensions and direction
  useMemo(() => {
    const wavesAlongFlow = 4 * density;
    const chevronsAcrossWidth = 1;
    
    if (direction === 'X' || direction === '-X') {
      texture.repeat.set(wavesAlongFlow, chevronsAcrossWidth);
      texture.rotation = direction === 'X' ? 0 : Math.PI;
    } else {
      texture.repeat.set(wavesAlongFlow, chevronsAcrossWidth); 
      texture.rotation = direction === 'Z' ? -Math.PI / 2 : Math.PI / 2;
    }
    texture.center.set(0.5, 0.5);
  }, [width, height, direction, density, texture]);

  useFrame((state, delta) => {
    // Constant subtraction moves it "forward" towards the chevron point
    texture.offset.x -= speed * delta * 0.4;
  });

  return (
    <group position={[0, 0.02, 0]}>
      {/* Background Plane with translucent light green color */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial 
          color="#bbf7d0" 
          transparent 
          opacity={0.5} 
          roughness={0.8}
        />
      </mesh>
      
      {/* Flowing Arrows Overlay - Solid Green */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial 
          map={texture} 
          transparent 
          opacity={0.7} 
          color="#16a34a"
          alphaTest={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
