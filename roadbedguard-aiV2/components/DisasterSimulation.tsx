import React, { useRef, useEffect, useState } from 'react';
import { ReinforcementMeasure } from '../types';

interface SimulationProps {
  width: number;
  height: number;
  disasterType: string;
  subgradeType: string;
  severity: number;
  measures?: ReinforcementMeasure[];
  initialMode?: 'disaster' | 'repair';
}

interface Point3D { x: number; y: number; z: number; }
interface Quad {
  p1: Point3D; p2: Point3D; p3: Point3D; p4: Point3D;
  color: string;
  avgZ: number; // For depth sorting
}

// Particle for grouting flow with Physics properties
interface Particle {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
  color: string;
}

const DisasterSimulation: React.FC<SimulationProps> = ({ 
  width, 
  height, 
  disasterType, 
  subgradeType,
  severity,
  measures = [],
  initialMode = 'disaster'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Camera State
  const [camera, setCamera] = useState({
    pitch: 0.5, // Vertical angle
    yaw: 0.8,   // Horizontal angle
    distance: 400, // Distance from target (Perspective)
    panX: 0,
    panY: 0
  });

  // Interaction State
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState<'rotate' | 'pan' | null>(null);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });

  // Simulation State
  const [mode, setMode] = useState<'disaster' | 'repair'>(initialMode);
  const [time, setTime] = useState(0); 
  const [isPlaying, setIsPlaying] = useState(false);
  const requestRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // --- Constants ---
  const GRID_X = 24; // Increased resolution
  const GRID_Y = 12; 
  const GRID_Z = 12; 
  const FOCAL_LENGTH = 600; // For perspective

  // --- Interaction Handlers ---
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setCamera(prev => ({
      ...prev,
      distance: Math.max(100, Math.min(1000, prev.distance + e.deltaY))
    }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
    if (e.button === 2 || e.button === 1) {
      setDragType('pan');
    } else {
      setDragType('rotate');
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setLastMouse({ x: e.clientX, y: e.clientY });

    if (dragType === 'rotate') {
      setCamera(prev => ({
        ...prev,
        yaw: prev.yaw + dx * 0.01,
        pitch: Math.max(-1.5, Math.min(1.5, prev.pitch + dy * 0.01))
      }));
    } else if (dragType === 'pan') {
      setCamera(prev => ({
        ...prev,
        panX: prev.panX + dx,
        panY: prev.panY + dy
      }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragType(null);
  };

  const handleContextMenu = (e: React.MouseEvent) => e.preventDefault();

  // --- Animation Loop ---
  const animate = () => {
    setTime(prev => {
      if (prev >= 100) {
        setIsPlaying(false);
        return 100;
      }
      return prev + 0.8; 
    });
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isPlaying) requestRef.current = requestAnimationFrame(animate);
    else if (requestRef.current) cancelAnimationFrame(requestRef.current);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [isPlaying]);

  useEffect(() => {
    setTime(0);
    setIsPlaying(true);
    particlesRef.current = [];
  }, [mode, measures]);

  // --- Rendering Core ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    }

    const W = rect?.width || 800;
    const H = rect?.height || 600;
    const CX = W / 2;
    const CY = H / 2;

    // Clear
    ctx.clearRect(0, 0, W, H);
    
    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#111827');
    grad.addColorStop(1, '#1f2937');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // --- Perspective Projection ---
    const project = (x: number, y: number, z: number): Point3D | null => {
      // 1. World Rotation (Camera Orbits Center)
      // Rotate Y (Yaw)
      let x1 = x * Math.cos(camera.yaw) - z * Math.sin(camera.yaw);
      let z1 = x * Math.sin(camera.yaw) + z * Math.cos(camera.yaw);
      
      // Rotate X (Pitch)
      let y2 = y * Math.cos(camera.pitch) - z1 * Math.sin(camera.pitch);
      let z2 = y * Math.sin(camera.pitch) + z1 * Math.cos(camera.pitch);

      // 2. Translate Camera Distance (z)
      // Camera is at (0, 0, -distance) looking at (0,0,0)
      let z3 = z2 + camera.distance;

      // Clip behind camera
      if (z3 <= 10) return null;

      // 3. Perspective Divide
      const scale = FOCAL_LENGTH / z3;
      
      return {
        x: CX + x1 * scale + camera.panX,
        y: CY + y2 * scale + camera.panY,
        z: z3 // Store depth for sorting
      };
    };

    // --- Elastic Mechanics Deformation Model ---
    // Uses decay function: exp(-k * dist^2)
    const modelW = width;
    const modelH = height;
    const modelD = width * 2; 
    const globalScale = 300 / Math.max(modelW, modelH, modelD); // Auto-scale to viewport

    const getElasticDeformation = (nx: number, ny: number, nz: number) => {
      let dx = 0, dy = 0, dz = 0;
      
      let progress = mode === 'disaster' ? time / 100 : Math.max(0, 1.0 - (time / 100));
      const mag = severity * (8) * progress; // Magnitude

      // Spatial Attenuation Logic
      if (disasterType.includes('沉降')) {
        // Center: nx=0.5. Decay outwards.
        const dist = Math.sqrt(Math.pow(nx - 0.5, 2) + Math.pow(nz - 0.5, 2));
        const decay = Math.exp(-dist * dist * 10); // k=10
        dy = mag * decay;
      } 
      else if (disasterType.includes('滑塌') || disasterType.includes('垮塌')) {
        // Shear plane logic
        if (nx > 0.5) {
             // Distance from slip surface
             const slipDist = nx - 0.5;
             const decay = Math.min(1, slipDist * 2);
             dx = mag * 1.5 * decay;
             dy = mag * 1.0 * decay;
        }
      } 
      else if (disasterType.includes('冻胀')) {
        // Periodic heave
        dy = -mag * 0.5 * Math.sin(nx * 10) * Math.sin(nz * 5) * Math.exp(-Math.pow(ny,2));
      }

      return { dx, dy, dz };
    };

    const quads: Quad[] = [];

    // --- 1. Draw Terrain Mesh ---
    for (let x = 0; x < GRID_X - 1; x++) {
      for (let y = 0; y < GRID_Y - 1; y++) {
        for (let z = 0; z < GRID_Z - 1; z++) {
           const isSurface = y === GRID_Y - 2 || x === GRID_X - 2 || x === 0 || z === GRID_Z - 2 || z === 0;
           if (!isSurface) continue;

           const getVert = (ix: number, iy: number, iz: number) => {
              const nx = ix / (GRID_X - 1);
              const ny = iy / (GRID_Y - 1);
              const nz = iz / (GRID_Z - 1);
              
              const slopeFactor = subgradeType === 'fill' ? (1 - ny * 0.4) : 1;
              const rawX = (nx - 0.5) * modelW * slopeFactor * globalScale;
              const rawY = -(ny - 0.5) * modelH * globalScale; 
              const rawZ = (nz - 0.5) * modelD * globalScale;

              const def = getElasticDeformation(nx, ny, nz);
              
              return { 
                  x: rawX + def.dx * globalScale, 
                  y: rawY + def.dy * globalScale, 
                  z: rawZ + def.dz * globalScale
              };
           };

           const v00 = getVert(x, y, z);
           const v10 = getVert(x+1, y, z);
           const v01 = getVert(x, y+1, z);
           const v11 = getVert(x+1, y+1, z);
           const v00z = getVert(x, y, z+1);
           const v10z = getVert(x+1, y, z+1);
           const v01z = getVert(x, y+1, z+1);
           const v11z = getVert(x+1, y+1, z+1);

           let baseColor = '#6b7280';
           
           // Color Logic (Damage Heatmap)
           const nx = x / (GRID_X - 1);
           let isDamaged = false;
           if (disasterType.includes('沉降') && Math.abs(nx - 0.5) < 0.2) isDamaged = true;
           if (disasterType.includes('滑塌') && nx > 0.6) isDamaged = true;

           if (isDamaged) {
              if (mode === 'disaster') baseColor = time > 20 ? '#ef4444' : '#6b7280';
              else baseColor = time > 50 ? '#10b981' : '#ef4444';
           }

           const addQuad = (p1w: Point3D, p2w: Point3D, p3w: Point3D, p4w: Point3D, col: string) => {
              const pp1 = project(p1w.x, p1w.y, p1w.z);
              const pp2 = project(p2w.x, p2w.y, p2w.z);
              const pp3 = project(p3w.x, p3w.y, p3w.z);
              const pp4 = project(p4w.x, p4w.y, p4w.z);
              
              if(pp1 && pp2 && pp3 && pp4) {
                  quads.push({
                    p1: pp1, p2: pp2, p3: pp3, p4: pp4,
                    color: col,
                    avgZ: (pp1.z + pp2.z + pp3.z + pp4.z) / 4
                  });
              }
           };

           // Only draw faces facing out (Back-face culling simulation)
           if (y === GRID_Y - 2) addQuad(v01, v11, v11z, v01z, baseColor); // Top
           if (x === GRID_X - 2) addQuad(v10, v10z, v11z, v11, baseColor); // Right
           if (z === GRID_Z - 2) addQuad(v00z, v10z, v11z, v01z, baseColor); // Front
           if (x === 0) addQuad(v00z, v00, v01, v01z, baseColor); // Left
        }
      }
    }

    // --- 2. Physics Particle System (Repair Mode) ---
    if (mode === 'repair') {
      const repairProgress = time / 100;
      
      measures.forEach(measure => {
        // Grouting: Particle Flow with Physics
        if (measure.id === 'm2' || measure.id === 'nm1') {
           const cx = 0; const cz = 0; // Center
           
           if (isPlaying && time < 95) {
             for(let i=0; i<4; i++) {
                const angle = Math.random() * Math.PI * 2;
                particlesRef.current.push({
                  x: cx, 
                  y: -modelH * 0.2 * globalScale,
                  z: cz,
                  vx: Math.cos(angle) * (Math.random() * 2), 
                  vy: 3 + Math.random() * 2,
                  vz: Math.sin(angle) * (Math.random() * 2),
                  life: 1.0,
                  color: measure.id === 'nm1' ? '#fbbf24' : '#60a5fa' // Polymer: Yellow, Cement: Blue
                });
             }
           }
        }
      });

      // Update Physics
      particlesRef.current.forEach(p => {
        const gravity = 0.15;
        const drag = 0.95;
        
        p.vy += gravity; // Gravity pulls down (Screen Y is down)
        p.vx *= drag;
        p.vy *= drag;
        p.vz *= drag;
        
        // Random turbulence
        p.vx += (Math.random() - 0.5) * 0.1;
        p.vz += (Math.random() - 0.5) * 0.1;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;
        
        // Non-linear decay
        p.life -= 0.015 * (1 + (1-p.life)); 

        if (p.life > 0) {
           const pp = project(p.x, p.y, p.z);
           if (pp) {
             const size = 3 * (FOCAL_LENGTH / pp.z); // Perspective scale for particles
             quads.push({
               p1: {x: pp.x-size, y: pp.y-size, z: pp.z},
               p2: {x: pp.x+size, y: pp.y-size, z: pp.z},
               p3: {x: pp.x+size, y: pp.y+size, z: pp.z},
               p4: {x: pp.x-size, y: pp.y+size, z: pp.z},
               color: p.color,
               avgZ: pp.z
             });
           }
        }
      });
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    }

    // Sort Quads (Painter's Algo)
    quads.sort((a, b) => b.avgZ - a.avgZ);

    // Draw
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    quads.forEach(q => {
      ctx.fillStyle = q.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.beginPath();
      ctx.moveTo(q.p1.x, q.p1.y);
      ctx.lineTo(q.p2.x, q.p2.y);
      ctx.lineTo(q.p3.x, q.p3.y);
      ctx.lineTo(q.p4.x, q.p4.y);
      ctx.closePath();
      ctx.fill();
      // Only stroke terrain
      if (q.avgZ > 100) ctx.stroke(); 
    });

  }, [width, height, disasterType, subgradeType, severity, camera, time, mode, measures]);

  return (
    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-inner border border-gray-700 flex flex-col h-full min-h-[350px]">
      <div className="flex justify-between items-center p-3 bg-gray-800 text-white border-b border-gray-700">
        <div className="flex items-center space-x-4">
           {/* Mode Tabs */}
           <div className="flex bg-gray-700 rounded-lg p-1">
             <button 
               onClick={() => setMode('disaster')}
               className={`px-3 py-1 rounded text-xs font-bold transition-colors ${mode === 'disaster' ? 'bg-red-500 text-white' : 'text-gray-300 hover:text-white'}`}
             >
               灾损
             </button>
             <button 
               onClick={() => setMode('repair')}
               className={`px-3 py-1 rounded text-xs font-bold transition-colors ${mode === 'repair' ? 'bg-green-500 text-white' : 'text-gray-300 hover:text-white'}`}
             >
               抢修
             </button>
           </div>
        </div>
        
        <div className="flex items-center space-x-2 text-xs text-gray-400">
           <span>Perspective (Drag to Orbit)</span>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="relative flex-1 bg-gray-900 cursor-move overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onContextMenu={handleContextMenu}
      >
        <canvas ref={canvasRef} className="block" />
        
        {/* Repair Overlay Info */}
        {mode === 'repair' && (
          <div className="absolute bottom-4 left-4 bg-gray-800/90 text-white px-3 py-2 rounded border border-gray-600 text-xs shadow-lg pointer-events-none">
            <div className="font-bold mb-1 border-b border-gray-600 pb-1">
              {time < 100 ? '🚧 施工中 (Physics Active)' : '✅ 完成'} ({time.toFixed(0)}%)
            </div>
          </div>
        )}
      </div>

      <div className="p-2 bg-gray-800 border-t border-gray-700 flex items-center space-x-2">
        <button 
          onClick={() => {
            if (time >= 100) setTime(0);
            setIsPlaying(!isPlaying);
          }}
          className="bg-primary hover:bg-blue-600 text-white p-1.5 rounded-full transition-colors shadow-lg focus:outline-none"
        >
          {isPlaying ? (
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
             </svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
             </svg>
          )}
        </button>
        <div className="flex-1 relative">
           <input 
             type="range" min="0" max="100" 
             value={time}
             onChange={(e) => setTime(Number(e.target.value))}
             className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full"
           />
        </div>
      </div>
    </div>
  );
};

export default DisasterSimulation;