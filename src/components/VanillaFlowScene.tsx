import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface VanillaFlowSceneProps {
  direction: 'X' | '-X' | 'Z' | '-Z';
  speed: number;
  isRunning: boolean;
}

export const VanillaFlowScene: React.FC<VanillaFlowSceneProps> = ({ direction, speed, isRunning }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    textures: THREE.CanvasTexture[];
    frameId: number;
    params: { speed: number; isRunning: boolean };
  } | null>(null);

  // Synchronize props to the ref for the animation loop
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.params = { speed, isRunning };
    }
  }, [speed, isRunning]);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- SETUP ---
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(25, 20, 25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.outline = 'none';
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.1;

    // --- LIGHTS ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(20, 30, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);
    
    const pointLight = new THREE.PointLight(0x38bdf8, 0.8);
    pointLight.position.set(-20, 10, -20);
    scene.add(pointLight);

    // --- GRID & GROUND ---
    const grid = new THREE.GridHelper(100, 100, 0x334155, 0x1e293b);
    scene.add(grid);

    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // --- FLOW ASSETS ---
    const createArrowTexture = (dir: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = 'white'; 
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(20, 10);
        ctx.lineTo(100, 64);
        ctx.lineTo(20, 118);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 1);
      tex.rotation = dir === 'X' ? 0 : dir === '-X' ? Math.PI : dir === 'Z' ? -Math.PI / 2 : Math.PI / 2;
      tex.center.set(0.5, 0.5);
      return tex;
    };

    const textures: THREE.CanvasTexture[] = [];
    const createFlowPipe = (w: number, h: number, dir: string, pos: [number, number, number]) => {
      const tex = createArrowTexture(dir);
      textures.push(tex);

      const group = new THREE.Group();
      group.position.set(pos[0], pos[1], pos[2]);
      scene.add(group);

      // Background
      const bg = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.1, roughness: 0.8 })
      );
      bg.rotation.x = -Math.PI / 2;
      group.add(bg);

      // Animation Layer
      const arrows = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.7, color: 0x38bdf8, alphaTest: 0.05, side: THREE.DoubleSide })
      );
      arrows.rotation.x = -Math.PI / 2;
      arrows.position.y = 0.01;
      group.add(arrows);

      // Wireframe Frame
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.1, 0.05, h + 0.1),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true, opacity: 0.2, transparent: true })
      );
      frame.position.y = 0;
      group.add(frame);
    };

    // Create 4 Pipes in a loop (Pinwheel Clockwise)
    createFlowPipe(32, 4, 'X', [2, 0.02, -16]);
    createFlowPipe(32, 4, '-X', [-2, 0.02, 16]);
    createFlowPipe(4, 32, 'Z', [16, 0.02, 2]);
    createFlowPipe(4, 32, '-Z', [-16, 0.02, -2]);

    // Boundary Frame for Scene
    const mainFrame = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true, opacity: 0.1, transparent: true })
    );
    scene.add(mainFrame);

    sceneRef.current = { 
      renderer, scene, camera, controls, textures, frameId: 0, 
      params: { speed, isRunning } 
    };

    // --- ANIMATION LOOP ---
    const clock = new THREE.Clock();
    const animate = () => {
      const current = sceneRef.current;
      if (!current) return;
      
      const delta = Math.min(clock.getDelta(), 0.1);
      current.controls.update();

      if (current.params.isRunning && current.params.speed > 0) {
        current.textures.forEach(tex => {
          tex.offset.x -= current.params.speed * delta * 0.4;
        });
      }

      current.renderer.render(current.scene, current.camera);
      current.frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.offsetWidth;
      const h = containerRef.current.offsetHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.frameId);
        renderer.dispose();
        textures.forEach(t => t.dispose());
        groundGeo.dispose();
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full absolute inset-0 overflow-hidden" 
      style={{ touchAction: 'none', pointerEvents: 'auto' }} 
    />
  );
};
