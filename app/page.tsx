'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { getPositions, getPhaseName } from '@/lib/astronomy';
import { MoonPhase } from '@/components/MoonPhase';
import { Play, Pause, FastForward, Rewind } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const [date, setDate] = useState(new Date('2024-01-01T12:00:00Z'));
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const lastUpdateRef = useRef(Date.now());
  
  // Container dimensions for dynamic orbit sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Moon dragging state
  const [isDraggingMoon, setIsDraggingMoon] = useState(false);
  const dragLastAngle = useRef(0);

  useEffect(() => {
    setDate(new Date());
    setIsMounted(true);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Calculate dynamic orbit radius robustly
  const orbitRadius = useMemo(() => {
    const minDim = Math.min(dimensions.width, dimensions.height);
    return Math.max(minDim * 0.35, 80); 
  }, [dimensions]);

  const handleMoonPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsDraggingMoon(true);
    setIsPlaying(false);
    
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      dragLastAngle.current = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    }
  };

  useEffect(() => {
    if (!isMounted) return;
    let animationFrameId: number;
    
    const update = () => {
      const now = Date.now();
      const dt = (now - lastUpdateRef.current) / 1000;
      lastUpdateRef.current = now;
      
      if (isPlaying) {
        setDate(prevDate => new Date(prevDate.getTime() + speed * dt * 24 * 60 * 60 * 1000));
      }
      
      animationFrameId = requestAnimationFrame(update);
    };
    
    lastUpdateRef.current = Date.now();
    animationFrameId = requestAnimationFrame(update);
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, speed, isMounted]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingMoon || !containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
      let delta = currentAngle - dragLastAngle.current;
      
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;

      const deltaDays = (delta / (2 * Math.PI)) * 29.53;

      setDate(prev => new Date(prev.getTime() + deltaDays * 24 * 60 * 60 * 1000));
      dragLastAngle.current = currentAngle;
    };

    const handlePointerUp = () => setIsDraggingMoon(false);

    if (isDraggingMoon) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingMoon]);

  const { phase } = getPositions(date);
  const phaseName = getPhaseName(phase);
  const illumination = (0.5 * (1 - Math.cos(phase * 2 * Math.PI))) * 100;
  const moonAngle = Math.PI + phase * 2 * Math.PI;

  // Geometric coordinates for visual cone
  const earthR = Math.max(orbitRadius * 0.45, 50) / 2;
  const moonR = Math.max(orbitRadius * 0.18, 20) / 2;
  const ex = orbitRadius + earthR * Math.cos(moonAngle);
  const ey = orbitRadius + earthR * Math.sin(moonAngle);
  const mx = orbitRadius + orbitRadius * Math.cos(moonAngle);
  const my = orbitRadius + orbitRadius * Math.sin(moonAngle);
  const nx = Math.cos(moonAngle + Math.PI / 2) * moonR;
  const ny = Math.sin(moonAngle + Math.PI / 2) * moonR;

  return (
    <div className="flex flex-col h-[100dvh] p-4 md:p-6 lg:p-8 xl:p-10 gap-6 lg:gap-8 w-full max-w-[1800px] mx-auto font-sans select-none text-[#f0f2f5] overflow-hidden bg-[#05070a]">
      
      {/* Fluid Main Content */}
      <main className="flex flex-col lg:flex-row gap-4 xl:gap-6 flex-1 min-h-0 w-full">
        
        {/* Responsive System View */}
        <section 
          ref={containerRef}
          className="flex-[2] xl:flex-[2.5] bg-[radial-gradient(circle_at_center,#11141d_0%,#05070a_100%)] border border-white/5 rounded-[32px] relative overflow-hidden flex items-center justify-center shadow-lg group min-h-[300px]"
        >
          {/* Subtle Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(circle_at_center,black_40%,transparent_100%)] pointer-events-none"></div>

          {isMounted && dimensions.width > 0 && (
            <div className="relative flex items-center justify-center pointer-events-none w-full h-full">
              
              {/* Perfectly seamless sunlight beam from the left */}
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,214,0,0.06)_0%,rgba(255,214,0,0.01)_40%,transparent_80%)] pointer-events-none mix-blend-screen"></div>
              
              {/* Simulated Sun Orb (Half off-screen so it bleeds naturally) */}
              <div className="absolute left-[-60px] top-1/2 -translate-y-1/2 w-[120px] h-[120px] bg-[#ffebb3] rounded-full shadow-[0_0_120px_50px_rgba(255,214,0,0.15)] blur-[10px] pointer-events-none mix-blend-screen"></div>
              
              {/* Earth with Minimal Textures */}
              <div 
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full z-10 transition-all duration-700 overflow-hidden bg-[#1e40af]"
                style={{
                  width: earthR * 2,
                  height: earthR * 2,
                  boxShadow: `0 0 40px rgba(59,130,246,0.15)`
                }}
              >
                {/* Abstract Continents SVG */}
                <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-70">
                  <path d="M 15 40 Q 25 20 45 30 T 70 20 T 85 45 Q 80 65 60 70 T 30 80 T 15 40 Z" fill="#166534" />
                  <path d="M 10 70 Q 20 60 30 75 T 45 95 T 15 90 Z" fill="#166534" />
                  <path d="M 75 80 Q 90 70 95 85 T 80 95 Z" fill="#166534" />
                </svg>
                {/* Day/Night Overlay */}
                <div 
                  className="absolute inset-0 rounded-full" 
                  style={{
                    boxShadow: `inset -${orbitRadius * 0.15}px 0 ${orbitRadius * 0.15}px rgba(0,0,0,0.95), inset 8px 0 16px rgba(255,255,255,0.2)`
                  }}
                ></div>
              </div>
              
              {/* Orbital Ring */}
              <div 
                className="absolute border border-dashed border-white/5 rounded-full transition-all duration-500 z-0"
                style={{ 
                  width: orbitRadius * 2, 
                  height: orbitRadius * 2,
                  left: '50%', top: '50%', transform: 'translate(-50%, -50%)' 
                }}
              ></div>
              
              {/* Flawless Geometric Tangent Sight Cone */}
              <svg 
                className="absolute z-0 pointer-events-none transition-opacity duration-300"
                style={{ 
                  width: orbitRadius * 2, 
                  height: orbitRadius * 2,
                  left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                  opacity: isDraggingMoon ? 0.6 : 0.2
                }}
              >
                <polygon 
                  points={`${ex},${ey} ${mx+nx},${my+ny} ${mx-nx},${my-ny}`} 
                  fill="rgba(255,255,255,0.03)" 
                />
                <line x1={ex} y1={ey} x2={mx+nx} y2={my+ny} stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1={ex} y1={ey} x2={mx-nx} y2={my-ny} stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1={ex} y1={ey} x2={mx - Math.cos(moonAngle)*moonR} y2={my - Math.sin(moonAngle)*moonR} stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2 4" />
              </svg>

              {/* Interactive Moon */}
              <motion.div 
                className={`absolute rounded-full z-20 pointer-events-auto ${isDraggingMoon ? 'cursor-grabbing' : 'cursor-grab hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]'}`}
                style={{
                  width: Math.max(orbitRadius * 0.18, 20),
                  height: Math.max(orbitRadius * 0.18, 20),
                  left: `calc(50% + ${Math.cos(moonAngle) * orbitRadius}px)`,
                  top: `calc(50% + ${Math.sin(moonAngle) * orbitRadius}px)`,
                  x: '-50%',
                  y: '-50%',
                  background: '#f8fafc',
                  boxShadow: 'inset -12px 0 10px rgba(0,0,0,0.95), inset 2px 0 6px rgba(255,255,255,0.3)'
                }}
                animate={{ scale: isDraggingMoon ? 1.25 : 1 }}
                whileHover={{ scale: isDraggingMoon ? 1.25 : 1.15 }}
                onPointerDown={handleMoonPointerDown}
              >
                {/* Visual craters */}
                <div className="absolute top-[20%] left-[30%] w-[20%] h-[20%] rounded-full bg-black/15 blur-[0.5px]"></div>
                <div className="absolute bottom-[25%] right-[25%] w-[18%] h-[18%] rounded-full bg-black/15 blur-[0.5px]"></div>
              </motion.div>
            </div>
          )}
        </section>

        {/* Analytic Sidebar */}
        <aside className="lg:w-[320px] xl:w-[360px] flex flex-col gap-4 xl:gap-6 shrink-0 h-full">
          
          {/* Phase Card */}
          <section className="flex-1 min-h-0 bg-[#11141d] border border-white/5 rounded-[32px] p-6 xl:p-10 flex flex-col items-center justify-center group relative overflow-hidden shadow-md">
            <div className="absolute top-6 xl:top-8 left-0 right-0 text-[10px] uppercase tracking-[.3em] font-bold text-[#8e96aa] w-full text-center">Phase Analysis</div>
            
            <div className="flex-1 w-full flex flex-col items-center justify-center overflow-hidden">
              <div className="w-[180px] h-[180px] xl:w-[220px] xl:h-[220px] mb-8 drop-shadow-[0_0_20px_rgba(255,255,255,0.15)] shrink-0 transition-transform duration-700 ease-in-out group-hover:scale-105">
                <MoonPhase phase={phase} />
              </div>
              <h2 className="text-2xl xl:text-4xl font-black text-white tracking-tighter mb-4 text-center leading-tight shrink-0">{phaseName}</h2>
              <div className="text-[10px] xl:text-xs text-[#3b82f6] font-bold uppercase tracking-widest bg-blue-500/10 px-5 py-2 rounded-full border border-blue-500/20 shrink-0">
                {illumination.toFixed(1)}% Illuminated
              </div>
            </div>
          </section>
        </aside>
      </main>

      {/* Symmetric Dashboard Footer */}
      <footer className="shrink-0 flex flex-col lg:flex-row items-center justify-between w-full pt-1 pb-2 gap-8 lg:gap-6">
        
        {/* Left Segment: Brand Anchor */}
        <div className="flex justify-center lg:justify-start lg:w-[280px] shrink-0 order-3 lg:order-1">
          <div className="text-xl md:text-2xl font-black tracking-tighter text-white flex items-center gap-3 select-none">
            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-[#3b82f6] to-blue-700 shadow-[0_0_20px_rgba(59,130,246,0.35)] flex items-center justify-center">
              <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-white rounded-full"></div>
            </div>
            LUNA<span className="text-[#3b82f6] font-extralight tracking-widest ml-1 opacity-90">SYSTEM</span>
          </div>
        </div>

        {/* Middle Segment: Fluid Seekbar */}
        <div className="flex-1 w-full max-w-4xl flex items-center gap-4 justify-center order-1 lg:order-2 px-2">
          <span className="text-[10px] font-bold text-[#8e96aa] tracking-[0.25em] w-12 text-right shrink-0">-30x</span>
          <div className="relative h-1.5 flex-1 bg-white/5 rounded-full flex items-center border border-white/5 shadow-inner">
            <input 
              type="range" 
              min="-30" 
              max="30" 
              step="1"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
            />
            {/* Track Fill */}
            <div 
              className="absolute top-0 bottom-0 bg-[#3b82f6]/70 rounded-full" 
              style={{ 
                left: speed < 0 ? `${(speed + 30) / 60 * 100}%` : '50%', 
                right: speed >= 0 ? `${100 - (speed + 30) / 60 * 100}%` : '50%' 
              }} 
            />
            {/* Thumb */}
            <motion.div 
              className="w-3.5 h-3.5 bg-white rounded-full border-[2.5px] border-[#3b82f6] shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none absolute"
              style={{ left: `calc(${(speed + 30) / 60 * 100}% - 7px)` }}
              animate={{ scale: isDraggingMoon ? 0.8 : 1 }}
            />
            {/* Center mark */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[2px] h-3.5 bg-white/40 rounded-full pointer-events-none"></div>
          </div>
          <span className="text-[10px] font-bold text-[#8e96aa] tracking-[0.25em] w-12 text-left shrink-0">+30x</span>
        </div>

        {/* Right Segment: Playback Box */}
        <div className="flex justify-center lg:justify-end lg:w-[280px] shrink-0 order-2 lg:order-3">
          <div className="flex items-center gap-2 shrink-0 bg-[#11141d]/90 backdrop-blur-xl border border-white/10 rounded-full px-3 py-2 shadow-2xl">
            <button 
              onClick={() => setSpeed(Math.max(-30, speed - 5))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#8e96aa] hover:text-white transition-colors hover:bg-white/5 relative z-20 group"
            >
              <Rewind size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-10 h-10 rounded-full bg-[#3b82f6] text-white flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.6)] transition-all hover:scale-105 active:scale-95 border border-blue-400/40 mx-2 relative z-20"
            >
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
            </button>
            <button 
              onClick={() => setSpeed(Math.min(30, speed + 5))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#8e96aa] hover:text-white transition-colors hover:bg-white/5 relative z-20 group"
            >
              <FastForward size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </footer>
    </div>
  );
}
