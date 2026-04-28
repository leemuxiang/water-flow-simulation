import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { Play, Pause, ChevronRight, ChevronLeft, ChevronUp, ChevronDown, Code, Info } from 'lucide-react';
import { FlowArea } from './components/FlowArea';
import { VanillaFlowScene } from './components/VanillaFlowScene';
import { motion, AnimatePresence } from 'motion/react';

type Direction = 'X' | '-X' | 'Z' | '-Z';

export default function App() {
  const [activeTab, setActiveTab] = useState<'A' | 'B'>('A');
  const [direction, setDirection] = useState<Direction>('X');
  const [speed, setSpeed] = useState(1);
  const [isRunning, setIsRunning] = useState(true);

  const directions: { val: Direction; label: string; icon: React.ReactNode }[] = [
    { val: 'X', label: '+X Axis', icon: <ChevronRight size={14} /> },
    { val: '-X', label: '-X Axis', icon: <ChevronLeft size={14} /> },
    { val: 'Z', label: '+Z Axis', icon: <ChevronDown size={14} /> },
    { val: '-Z', label: '-Z Axis', icon: <ChevronUp size={14} /> },
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#0f172a] font-sans text-[#f1f5f9] overflow-hidden">
      {/* Header - Geometric Balance Style */}
      <header className="border-b border-[#334155] p-6 flex justify-between items-center bg-[#0f172a] z-20">
        <div>
          <h1 className="text-xl font-semibold tracking-tight m-0">XZ Flow Simulation Logic</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] text-[#94a3b8] font-mono tracking-widest uppercase">Three.js & R3F Architecture Design</span>
            <div className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'bg-[#38bdf8] animate-pulse' : 'bg-red-500'}`} />
          </div>
        </div>
        
        {/* Tab Controls */}
        <div className="flex gap-2 bg-[#1e293b] p-1 rounded border border-[#334155]">
          <button 
            onClick={() => setActiveTab('A')}
            className={`px-8 py-2 text-[12px] font-bold uppercase tracking-widest transition-all rounded ${
              activeTab === 'A' ? 'bg-[#38bdf8] text-[#0f172a]' : 'text-white opacity-40 hover:opacity-100'
            }`}
          >
            Tab A
          </button>
          <button 
            onClick={() => setActiveTab('B')}
            className={`px-8 py-2 text-[12px] font-bold uppercase tracking-widest transition-all rounded ${
              activeTab === 'B' ? 'bg-[#38bdf8] text-[#0f172a]' : 'text-white opacity-40 hover:opacity-100'
            }`}
          >
            Tab B
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'A' ? (
          <>
            {/* Left Control Panel (Tab A) */}
            <div className="w-80 border-r border-[#334155] bg-[#0f172a] p-8 overflow-y-auto z-10 shrink-0">
              <div className="space-y-10">
                <section>
                  <h2 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#94a3b8] mb-6">Technical Strategy</h2>
                  <div className="bg-[#1e293b] border border-[#334155] rounded p-4 font-mono text-xs text-[#38bdf8] mb-4 overflow-hidden">
                    <div className="opacity-50 text-[9px] mb-1">// UV Offset Strategy</div>
                    <div>mesh.material.map.offset.x += speed;</div>
                    <div>mesh.material.map.wrapS = RepeatWrapping;</div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#cbd5e1] font-light">
                    To ensure cross-compatibility, use a Texture-based offset. The animation logic resides in the Render Loop.
                  </p>
                </section>

                <section>
                  <h2 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#94a3b8] mb-6">Vector Directions</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {directions.map((d) => (
                      <button
                        key={d.val}
                        onClick={() => setDirection(d.val)}
                        className={`flex items-center justify-between px-3 py-2.5 transition-all text-[11px] font-bold uppercase border ${
                          direction === d.val 
                          ? 'bg-[#38bdf8] text-[#0f172a] border-[#38bdf8]' 
                          : 'bg-[#334155] text-white border-transparent hover:border-[#38bdf8]/50'
                        }`}
                      >
                        <span>{d.label}</span>
                        {d.icon}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#94a3b8] mb-6">Flow Control</h2>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between text-[11px] font-mono text-[#94a3b8]">
                        <span>INTENSITY</span>
                        <span className="text-[#38bdf8]">{speed.toFixed(1)}u</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.1"
                        value={speed}
                        onChange={(e) => setSpeed(parseFloat(e.target.value))}
                        className="w-full h-1 bg-[#334155] appearance-none cursor-pointer accent-[#38bdf8]"
                      />
                    </div>
                    
                    <button
                      onClick={() => setIsRunning(!isRunning)}
                      className="w-full py-4 flex items-center justify-center gap-3 border-2 border-[#38bdf8] text-[#38bdf8] font-mono text-[11px] font-bold uppercase tracking-widest hover:bg-[#38bdf8] hover:text-[#0f172a] transition-all"
                    >
                      {isRunning ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                      {isRunning ? 'System Halt' : 'Initialize Flow'}
                    </button>
                  </div>
                </section>
              </div>
            </div>

            {/* Viewport Area (Tab A) */}
            <div className="flex-1 relative bg-radial-[circle_at_center,#1e293b_0%,#0f172a_100%] overflow-hidden">
              <Canvas shadows>
                <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={40} />
                <OrbitControls 
                  enableDamping 
                  dampingFactor={0.05} 
                  maxPolarAngle={Math.PI / 2.1}
                />
                
                <Suspense fallback={null}>
                </Suspense>

                <ambientLight intensity={0.7} />
                <directionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
                <pointLight position={[-10, 5, -10]} intensity={0.5} color="#38bdf8" />

                <Grid infiniteGrid fadeDistance={40} fadeStrength={5} cellSize={1} sectionColor="#334155" cellColor="#1e293b" />
                
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
                  <planeGeometry args={[100, 100]} />
                  <meshStandardMaterial color="#0f172a" roughness={1} />
                </mesh>

                {/* Loop Boundary Frame */}
                <mesh position={[0, -0.02, 0]}>
                  <boxGeometry args={[32.5, 0.05, 32.5]} />
                  <meshStandardMaterial color="#38bdf8" wireframe opacity={0.1} transparent />
                </mesh>
                
                {/* Top Flow: +X */}
                <group position={[2, 0, -16]}>
                  <FlowArea width={32} height={4} direction="X" speed={isRunning ? speed : 0} />
                  <mesh position={[0, -0.01, 0]}>
                    <boxGeometry args={[32.1, 0.04, 4.1]} />
                    <meshStandardMaterial color="#38bdf8" wireframe opacity={0.2} transparent />
                  </mesh>
                </group>

                {/* Bottom Flow: -X */}
                <group position={[-2, 0, 16]}>
                  <FlowArea width={32} height={4} direction="-X" speed={isRunning ? speed : 0} />
                  <mesh position={[0, -0.01, 0]}>
                    <boxGeometry args={[32.1, 0.04, 4.1]} />
                    <meshStandardMaterial color="#38bdf8" wireframe opacity={0.2} transparent />
                  </mesh>
                </group>

                {/* Right Flow: +Z */}
                <group position={[16, 0, 2]}>
                  <FlowArea width={4} height={32} direction="Z" speed={isRunning ? speed : 0} />
                  <mesh position={[0, -0.01, 0]}>
                    <boxGeometry args={[4.1, 0.04, 32.1]} />
                    <meshStandardMaterial color="#38bdf8" wireframe opacity={0.2} transparent />
                  </mesh>
                </group>

                {/* Left Flow: -Z */}
                <group position={[-16, 0, -2]}>
                  <FlowArea width={4} height={32} direction="-Z" speed={isRunning ? speed : 0} />
                  <mesh position={[0, -0.01, 0]}>
                    <boxGeometry args={[4.1, 0.04, 32.1]} />
                    <meshStandardMaterial color="#38bdf8" wireframe opacity={0.2} transparent />
                  </mesh>
                </group>

                <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={40} blur={2.5} far={4} />
              </Canvas>

              {/* Legend - Bottom Left Viewport */}
              <div className="absolute bottom-8 left-8 flex gap-8 z-10 pointer-events-none opacity-40 hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-3 text-xs text-[#94a3b8] font-medium uppercase tracking-widest">
                  <div className="w-3 h-3 bg-[#38bdf8]" /> Bounding Box
                </div>
                <div className="flex items-center gap-3 text-xs text-[#94a3b8] font-medium uppercase tracking-widest">
                  <div className="w-3 h-3 border border-[#38bdf8]" /> XZ Surface
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Sidebar (Tab B) - Unified with Tab A layout but showing Vanilla info */}
            <div className="w-80 border-r border-[#334155] bg-[#0f172a] p-8 overflow-y-auto z-10 shrink-0">
              <div className="space-y-10">
                <section>
                  <h2 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#38bdf8] mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#38bdf8] rounded-full"></span>
                    Vanilla Controls
                  </h2>
                  <div className="grid grid-cols-2 gap-2 mb-6">
                    {directions.map((d) => (
                      <button
                        key={d.val}
                        onClick={() => setDirection(d.val)}
                        className={`flex items-center justify-between px-3 py-2.5 transition-all text-[11px] font-bold uppercase border ${
                          direction === d.val 
                          ? 'bg-[#38bdf8] text-[#0f172a] border-[#38bdf8]' 
                          : 'bg-[#334155] text-white border-transparent hover:border-[#38bdf8]/50'
                        }`}
                      >
                        <span>{d.label}</span>
                        {d.icon}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between text-[11px] font-mono text-[#94a3b8]">
                        <span>INTENSITY</span>
                        <span className="text-[#38bdf8]">{speed.toFixed(1)}u</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.1"
                        value={speed}
                        onChange={(e) => setSpeed(parseFloat(e.target.value))}
                        className="w-full h-1 bg-[#334155] appearance-none cursor-pointer accent-[#38bdf8]"
                      />
                    </div>
                    
                    <button
                      onClick={() => setIsRunning(!isRunning)}
                      className={`w-full py-4 flex items-center justify-center gap-3 border-2 font-mono text-[11px] font-bold uppercase tracking-widest transition-all ${
                        isRunning ? 'border-red-500 text-red-500 bg-red-500/5' : 'border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5'
                      }`}
                    >
                      {isRunning ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                      {isRunning ? 'Halt Engine' : 'Resume Engine'}
                    </button>
                  </div>
                </section>

                <div className="h-px bg-[#334155]/30"></div>

                <section>
                  <h2 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#94a3b8] mb-4">Export Status</h2>
                  <div className="bg-[#1e293b] border border-[#334155] rounded p-4 font-mono text-xs text-[#38bdf8] mb-4 overflow-hidden">
                    <div className="opacity-50 text-[9px] mb-1">// userData metadata</div>
                    <div className="truncate">direction: {direction}</div>
                    <div>speed: {speed.toFixed(2)}</div>
                    <div>state: {isRunning ? 'active' : 'idle'}</div>
                  </div>
                </section>

                <section className="bg-[#1e293b]/30 p-6 border-l-2 border-[#38bdf8]">
                  <h4 className="text-[10px] font-bold uppercase mb-4 tracking-widest text-[#38bdf8]">Logic Mapping</h4>
                  <ul className="space-y-3 text-[10px] text-[#94a3b8] list-none p-0 font-mono">
                    <li className="flex items-center gap-3"><span className="text-[#38bdf8]">√</span> Canvas Event Listeners</li>
                    <li className="flex items-center gap-3"><span className="text-[#38bdf8]">√</span> Matrix Transformation</li>
                    <li className="flex items-center gap-3"><span className="text-[#38bdf8]">√</span> Parity Visualization</li>
                  </ul>
                </section>
              </div>
            </div>

            {/* Viewport Area (Tab B) - Vanilla Three.js */}
            <div className="flex-1 relative bg-[#0f172a] overflow-hidden">
              <div className="absolute top-6 left-6 z-30 px-3 py-1 bg-[#38bdf8]/20 border border-[#38bdf8]/40 backdrop-blur-sm rounded text-[9px] font-black uppercase tracking-[0.2em] text-[#38bdf8] pointer-events-none">
                Vanilla Three.js Engine Viewport
              </div>
              <div className="absolute inset-0 z-10">
                <VanillaFlowScene 
                  direction={direction} 
                  speed={isRunning ? speed : 0} 
                  isRunning={isRunning} 
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

