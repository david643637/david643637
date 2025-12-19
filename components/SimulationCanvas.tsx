import React, { useRef, useEffect, useMemo, useState } from 'react';
import { SimulationParams, SimulationState } from '../types';
import { Maximize2, Minimize2 } from 'lucide-react';

interface SimulationCanvasProps {
  params: SimulationParams;
  simState: SimulationState;
  showVectors: boolean;
  showGrid: boolean;
  setSimState: React.Dispatch<React.SetStateAction<SimulationState>>;
  isPlaying: boolean;
  onFinish: () => void;
}

// Canvas Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 400; // Represents river width + banks
const RIVER_Y_START = 60;  // Visual Top of river (Destination)
const RIVER_Y_END = 340;   // Visual Bottom of river (Start)

// Particle System Types
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 1.0 to 0.0
  decay: number;
  size: number;
  type: 'foam' | 'bubble';
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  params,
  simState,
  showVectors,
  showGrid,
  setSimState,
  isPlaying,
  onFinish,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Calculate pixel scaling based on river width to fit canvas
  const RIVER_HEIGHT_PX = RIVER_Y_END - RIVER_Y_START;
  const SCALE = RIVER_HEIGHT_PX / params.riverWidth; // pixels per meter

  // Generate static terrain details once (Grass, Stones) to prevent flickering
  const terrain = useMemo(() => {
    const grass = [];
    const stones = [];
    
    // Top Bank Grass
    for(let i = 0; i < 150; i++) {
      grass.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * (RIVER_Y_START - 15),
        h: 5 + Math.random() * 8,
        angle: (Math.random() - 0.5) * 0.5
      });
    }
    // Bottom Bank Grass
    for(let i = 0; i < 150; i++) {
      grass.push({
        x: Math.random() * CANVAS_WIDTH,
        y: RIVER_Y_END + 15 + Math.random() * (CANVAS_HEIGHT - RIVER_Y_END - 15),
        h: 5 + Math.random() * 8,
        angle: (Math.random() - 0.5) * 0.5
      });
    }

    // Shore Stones (Top & Bottom)
    for(let i = 0; i < 40; i++) {
      // Top shore
      stones.push({
        x: Math.random() * CANVAS_WIDTH,
        y: RIVER_Y_START - 2 - Math.random() * 10,
        r: 1 + Math.random() * 3,
        c: Math.random() > 0.5 ? '#d6d3d1' : '#a8a29e'
      });
      // Bottom shore
      stones.push({
        x: Math.random() * CANVAS_WIDTH,
        y: RIVER_Y_END + 2 + Math.random() * 10,
        r: 1 + Math.random() * 3,
        c: Math.random() > 0.5 ? '#d6d3d1' : '#a8a29e'
      });
    }

    return { grass, stones };
  }, []);

  // Coordinate Transformations
  const toCanvasX = (physX: number) => (CANVAS_WIDTH / 2) + physX * SCALE;
  const toCanvasY = (physY: number) => RIVER_Y_END - physY * SCALE;

  // Fullscreen Logic
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Physics Update Function
  const updatePhysics = (dt: number) => {
    if (simState.isFinished) return;

    // Convert angle to radians
    const thetaRad = (params.angle * Math.PI) / 180;

    // Velocity Components (m/s)
    const vBoatX = params.boatSpeed * Math.sin(thetaRad);
    const vBoatY = params.boatSpeed * Math.cos(thetaRad);
    
    // Resultant Velocity
    const vResX = vBoatX + params.riverSpeed;
    const vResY = vBoatY;

    // Update Position (meters)
    let newX = simState.x + vResX * dt;
    let newY = simState.y + vResY * dt;
    let newTime = simState.time + dt;
    let finished = false;

    // Check collision with destination bank
    if (newY >= params.riverWidth) {
      const remainingDist = params.riverWidth - simState.y;
      if (vResY > 0) {
        const timeStepFraction = remainingDist / vResY;
        newX = simState.x + vResX * timeStepFraction;
        newY = params.riverWidth;
        newTime = simState.time + timeStepFraction;
      }
      finished = true;
    }

    setSimState(prev => ({
      x: newX,
      y: newY,
      time: newTime,
      isFinished: finished,
      path: [...prev.path, { x: newX, y: newY }]
    }));

    if (finished) {
      onFinish();
    }
  };

  // Particle System Update
  const updateParticles = (dt: number, boatCanvasX: number, boatCanvasY: number, boatAngleRad: number) => {
    // 1. Spawn new particles if boat is moving
    if (isPlaying) {
      const spawnRate = 5; // particles per frame approx
      for(let i=0; i<spawnRate; i++) {
        // Emit from back of boat
        const offset = -25; // stern position relative to center
        const spread = 6;
        
        // Rotated offset
        const ex = boatCanvasX + offset * Math.sin(boatAngleRad) + (Math.random() - 0.5) * spread;
        const ey = boatCanvasY + offset * Math.cos(boatAngleRad) + (Math.random() - 0.5) * spread;

        particlesRef.current.push({
          x: ex,
          y: ey,
          vx: (Math.random() - 0.5) * 10 + (params.riverSpeed * SCALE * 0.8), // Initial slight drift
          vy: (Math.random() - 0.5) * 10,
          life: 1.0,
          decay: 0.5 + Math.random() * 1.5, // decay speed
          size: 2 + Math.random() * 3,
          type: Math.random() > 0.7 ? 'bubble' : 'foam'
        });
      }
    }

    // 2. Update existing particles
    particlesRef.current.forEach(p => {
      p.life -= p.decay * dt;
      // Particles drift with river current
      p.x += (params.riverSpeed * SCALE) * dt; 
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.size += 10 * dt; // expand
    });

    // 3. Cleanup dead particles
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
  };

  // Animation Loop
  const animate = (time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = (time - lastTimeRef.current) / 1000; // Seconds
    lastTimeRef.current = time;

    const safeDelta = Math.min(deltaTime, 0.1);

    // Calc boat position for particles
    const boatPixelX = toCanvasX(simState.x);
    const boatPixelY = toCanvasY(simState.y);
    const boatAngleRad = (params.angle * Math.PI) / 180;

    if (isPlaying) {
      updatePhysics(safeDelta);
    }

    // Always update particles (they drift even if boat stops)
    updateParticles(safeDelta, boatPixelX, boatPixelY, boatAngleRad);
    
    draw(time);
    animationRef.current = requestAnimationFrame(animate);
  };

  // Drawing Logic
  const draw = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);

    // --- 1. Draw River (Multi-layered Water) ---
    // Base Gradient
    const riverGradient = ctx.createLinearGradient(0, RIVER_Y_START, 0, RIVER_Y_END);
    riverGradient.addColorStop(0, '#38bdf8'); // Shore
    riverGradient.addColorStop(0.5, '#0ea5e9'); // Deep
    riverGradient.addColorStop(1, '#38bdf8'); // Shore
    ctx.fillStyle = riverGradient;
    ctx.fillRect(0, RIVER_Y_START, width, RIVER_Y_END - RIVER_Y_START);

    // Wave Layer 1 (Slow, Deep)
    drawWaves(ctx, time, 0.5, 50, 0.1, 'rgba(255,255,255,0.1)');
    // Wave Layer 2 (Fast, Surface)
    drawWaves(ctx, time, 1.2, 30, 0.2, 'rgba(255,255,255,0.2)');


    // --- 2. Draw Banks (Textured) ---
    // Top Bank
    ctx.fillStyle = '#86efac'; // Grass Base
    ctx.fillRect(0, 0, width, RIVER_Y_START - 12);
    ctx.fillStyle = '#fde047'; // Sand Base
    ctx.fillRect(0, RIVER_Y_START - 12, width, 12);
    ctx.fillStyle = '#eab308'; // Wet Sand
    ctx.fillRect(0, RIVER_Y_START - 3, width, 3);

    // Bottom Bank
    ctx.fillStyle = '#eab308'; // Wet Sand
    ctx.fillRect(0, RIVER_Y_END, width, 3);
    ctx.fillStyle = '#fde047'; // Sand
    ctx.fillRect(0, RIVER_Y_END + 3, width, 12);
    ctx.fillStyle = '#86efac'; // Grass
    ctx.fillRect(0, RIVER_Y_END + 15, width, height - (RIVER_Y_END + 15));

    // Draw Static Terrain Details
    terrain.grass.forEach(g => {
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.quadraticCurveTo(g.x + Math.sin(g.angle)*5, g.y - g.h/2, g.x + Math.sin(g.angle)*10, g.y - g.h);
      ctx.stroke();
    });

    terrain.stones.forEach(s => {
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Signage
    drawSign(ctx, 'DESTINATION', 15, RIVER_Y_START - 40);
    drawSign(ctx, 'START', 15, RIVER_Y_END + 25);


    // --- 3. Grid System ---
    if (showGrid) {
      drawGrid(ctx, width, height, SCALE);
    }


    // --- 4. Wake & Particles ---
    // Polygon Wake (History)
    if (simState.path.length > 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      
      // Trace right side
      for (let i = 0; i < simState.path.length; i++) {
        const p = simState.path[i];
        const age = simState.path.length - 1 - i;
        const wakeWidth = 5 + age * 0.15;
        ctx.lineTo(toCanvasX(p.x) + wakeWidth, toCanvasY(p.y));
      }
      // Trace left side
      for (let i = simState.path.length - 1; i >= 0; i--) {
        const p = simState.path[i];
        const age = simState.path.length - 1 - i;
        const wakeWidth = 5 + age * 0.15;
        ctx.lineTo(toCanvasX(p.x) - wakeWidth, toCanvasY(p.y));
      }
      ctx.closePath();
      ctx.fill();

      // Trajectory Line (Dotted)
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; // Dark semi-transparent
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]); // Dotted pattern
      
      const startP = simState.path[0];
      ctx.moveTo(toCanvasX(startP.x), toCanvasY(startP.y));
      
      for (let i = 1; i < simState.path.length; i++) {
        const p = simState.path[i];
        ctx.lineTo(toCanvasX(p.x), toCanvasY(p.y));
      }
      ctx.stroke();
      ctx.restore();
    }

    // Foam Particles (Realtime)
    particlesRef.current.forEach(p => {
      ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.6})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });


    // --- 5. Draw Boat ---
    const boatPixelX = toCanvasX(simState.x);
    const boatPixelY = toCanvasY(simState.y);
    const boatAngleRad = (params.angle * Math.PI) / 180;

    ctx.save();
    ctx.translate(boatPixelX, boatPixelY);
    ctx.rotate(boatAngleRad);

    // Bobbing animation
    const bobOffset = Math.sin(time / 200) * 1.5;
    const rockAngle = Math.sin(time / 400) * 0.03;
    ctx.translate(0, bobOffset);
    ctx.rotate(rockAngle);

    // Draw Detailed Boat
    drawBoat(ctx);

    ctx.restore();


    // --- 6. Vectors ---
    if (showVectors) {
      drawVectors(ctx, boatPixelX, boatPixelY, params, SCALE);
    }
    
    // --- 7. Compass & UI ---
    drawCompass(ctx, width - 40, height - 40);

    // --- 8. Vignette ---
    const grad = ctx.createRadialGradient(width/2, height/2, height/2, width/2, height/2, width);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,width,height);
  };

  // --- Helper Functions ---

  const drawWaves = (ctx: CanvasRenderingContext2D, time: number, speed: number, wavelength: number, amplitude: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    const offset = (time * speed * params.riverSpeed * 20) % wavelength;
    
    // Draw multiple horizontal lines of waves
    for(let y = RIVER_Y_START + 10; y < RIVER_Y_END; y += 30) {
        // Stagger rows
        const rowShift = (y % 60 === 0) ? 0 : wavelength / 2;
        
        for (let x = -wavelength; x < CANVAS_WIDTH + wavelength; x += 10) {
            const effectiveX = x;
            const waveY = y + Math.sin((effectiveX + offset + rowShift) / wavelength * Math.PI * 2) * (10 * amplitude);
            
            if (x === -wavelength) ctx.moveTo(effectiveX, waveY);
            else ctx.lineTo(effectiveX, waveY);
        }
    }
    ctx.stroke();
  };

  const drawBoat = (ctx: CanvasRenderingContext2D) => {
    // Drop Shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;

    // Hull
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    
    ctx.beginPath();
    ctx.moveTo(0, -25); // Bow
    ctx.bezierCurveTo(10, -10, 12, 10, 10, 20); // Right
    ctx.lineTo(-10, 20); // Stern
    ctx.bezierCurveTo(-12, 10, -10, -10, 0, -25); // Left
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reset shadow
    ctx.shadowColor = 'transparent';

    // Deck
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.bezierCurveTo(7, -5, 8, 10, 7, 18);
    ctx.lineTo(-7, 18);
    ctx.bezierCurveTo(-8, 10, -7, -5, 0, -15);
    ctx.fill();

    // Windshield
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.quadraticCurveTo(0, -6, 6, -2);
    ctx.lineTo(7, 3);
    ctx.lineTo(-7, 3);
    ctx.fill();

    // Stripes (Red)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(3, -5);
    ctx.lineTo(0, -8);
    ctx.lineTo(-3, -5);
    ctx.fill();

    // Motor
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-5, 20, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-3, 22, 6, 4);
    
    // Propeller hint
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, 28, 2, 0, Math.PI*2);
    ctx.fill();
  };

  const drawVectors = (ctx: CanvasRenderingContext2D, x: number, y: number, params: SimulationParams, scale: number) => {
    const VECTOR_SCALE = 20;
    const thetaRad = (params.angle * Math.PI) / 180;
    
    const vBoatX = params.boatSpeed * Math.sin(thetaRad);
    const vBoatY = params.boatSpeed * Math.cos(thetaRad);
    // Invert Y for canvas
    const vBoatVisX = vBoatX;
    const vBoatVisY = -vBoatY;

    // 1. Boat Vector (Red)
    drawArrow(ctx, x, y, vBoatVisX * VECTOR_SCALE, vBoatVisY * VECTOR_SCALE, '#ef4444', 3);

    // 2. River Vector (Blue) - Tip to Tail
    const vRiverVisX = params.riverSpeed;
    const vRiverVisY = 0;
    const headBoatX = x + vBoatVisX * VECTOR_SCALE;
    const headBoatY = y + vBoatVisY * VECTOR_SCALE;
    
    drawArrow(ctx, headBoatX, headBoatY, vRiverVisX * VECTOR_SCALE, vRiverVisY * VECTOR_SCALE, '#3b82f6', 3);

    // 3. Resultant Vector (Green)
    const vResVisX = vBoatVisX + vRiverVisX;
    const vResVisY = vBoatVisY + vRiverVisY;
    drawArrow(ctx, x, y, vResVisX * VECTOR_SCALE, vResVisY * VECTOR_SCALE, '#22c55e', 4);
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, color: string, width = 2) => {
    const headLen = 10;
    const angle = Math.atan2(dy, dx);
    const length = Math.sqrt(dx * dx + dy * dy);

    if (length < 1) return;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.lineTo(x + dx - headLen * Math.cos(angle - Math.PI / 6), y + dy - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x + dx - headLen * Math.cos(angle + Math.PI / 6), y + dy - headLen * Math.sin(angle + Math.PI / 6));
    ctx.fill();
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) => {
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.font = '10px monospace';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.textAlign = 'center';

      // Horizontal Grid Lines
      for (let d = 0; d <= params.riverWidth; d += 10) {
        const y = RIVER_Y_END - d * scale;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
        
        if (d % 20 === 0) { 
          ctx.fillText(`${d}m`, width - 20, y - 2);
        }
      }

      // Vertical Grid Lines
      const centerPhysX = 0;
      for (let d = 0; d < (width / scale) / 2; d += 10) {
        // Right
        let x = (width / 2) + d * scale;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        if (d > 0 && d % 20 === 0) ctx.fillText(`${d}m`, x + 2, RIVER_Y_END + 12);

        // Left
        if (d > 0) {
          x = (width / 2) - d * scale;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
          if (d % 20 === 0) ctx.fillText(`-${d}m`, x + 2, RIVER_Y_END + 12);
        }
      }
  };

  const drawSign = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number) => {
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    const textWidth = ctx.measureText(text).width;
    const padding = 10;
    
    // Post
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + textWidth/2 - 2, y + 20, 4, 15);
    
    // Board
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x, y, textWidth + padding * 2, 24);
    ctx.strokeStyle = '#d97706';
    ctx.strokeRect(x, y, textWidth + padding * 2, 24);
    
    // Text
    ctx.fillStyle = '#78350f';
    ctx.fillText(text, x + textWidth/2 + padding, y + 16);
  };

  const drawCompass = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.stroke();

    // N arrow
    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x - 5, y);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText('N', x, y - 24);
    // E arrow
    ctx.beginPath();
    ctx.moveTo(x + 20, y);
    ctx.lineTo(x, y - 5);
    ctx.lineTo(x, y + 5);
    ctx.fillStyle = '#64748b';
    ctx.fill();
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, params, simState, showVectors, showGrid]); 

  return (
    <div 
      ref={containerRef}
      className={`relative group cursor-crosshair bg-slate-900 overflow-hidden ${
        isFullscreen ? 'flex items-center justify-center' : 'rounded-xl border border-slate-300 shadow-xl w-full'
      }`}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className={`block touch-none ${
          isFullscreen ? 'max-w-full max-h-full w-auto h-auto' : 'w-full h-auto'
        }`}
      />
      
      {/* Fullscreen Button */}
      <button 
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 bg-black/30 hover:bg-black/50 text-white p-2 rounded-lg backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
      >
        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>

      {/* Legend overlay (now inside canvas container) */}
      {showVectors && (
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg border border-slate-200 shadow-sm text-xs space-y-1.5 pointer-events-none transition-opacity">
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-red-500 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 border-l-[4px] border-l-red-500 border-y-[3px] border-y-transparent"></div>
            </div>
            <span>Boat Velocity (Engine)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-blue-500 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 border-l-[4px] border-l-blue-500 border-y-[3px] border-y-transparent"></div>
            </div>
            <span>River Velocity</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-green-500 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 border-l-[4px] border-l-green-500 border-y-[3px] border-y-transparent"></div>
            </div>
            <span>Resultant Velocity</span>
          </div>
        </div>
      )}
    </div>
  );
};