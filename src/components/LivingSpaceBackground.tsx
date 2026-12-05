import {useEffect, useRef} from 'react';
import {useReducedMotion} from 'motion/react';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export function LivingSpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const HERITAGE_PALETTE = ['#D4785E', '#7AB88F', '#E8BA62', '#CBC3B6', '#A64B33'];

    // Particle nodes representing scientific starlight, molecules, and mathematical points
    const particles = Array.from({length: 70}, () => {
      const idx = Math.floor(Math.random() * 5);
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2.2 + 1,
        alpha: Math.random() * 0.5 + 0.25,
        paletteIdx: idx,
      };
    });

    let mouseX = width / 2;
    let mouseY = height / 2;
    const ripples: Ripple[] = [];

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    };

    const handleInteraction = (clientX: number, clientY: number) => {
      ripples.push({
        x: clientX,
        y: clientY,
        radius: 5,
        maxRadius: 160,
        alpha: 0.8,
        color: HERITAGE_PALETTE[Math.floor(Math.random() * 4)],
      });
    };

    const handleClick = (e: MouseEvent) => {
      handleInteraction(e.clientX, e.clientY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleInteraction(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, {passive: true});
    window.addEventListener('click', handleClick);
    window.addEventListener('touchstart', handleTouchStart, {passive: true});

    let t = 0;
    const render = () => {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      const activePalette = HERITAGE_PALETTE;

      // Background radial gradient in Warm Heritage deep espresso
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.3,
        100,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9
      );
      bgGrad.addColorStop(0, '#1E1B18');
      bgGrad.addColorStop(0.5, '#161412');
      bgGrad.addColorStop(1, '#12100E');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw atmospheric nebula glow
      const nebula = ctx.createRadialGradient(
        width * 0.7 + Math.sin(t * 0.5) * 120,
        height * 0.4 + Math.cos(t * 0.3) * 90,
        60,
        width * 0.7,
        height * 0.4,
        650
      );
      nebula.addColorStop(0, 'rgba(212, 120, 94, 0.1)');
      nebula.addColorStop(0.5, 'rgba(122, 184, 143, 0.06)');
      nebula.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      // Draw & update interactive touch ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rip = ripples[r];
        rip.radius += 3.5;
        rip.alpha *= 0.94;

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color;
        ctx.globalAlpha = Math.max(0, rip.alpha);
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (rip.alpha < 0.02 || rip.radius >= rip.maxRadius) {
          ripples.splice(r, 1);
        }
      }

      // Update & draw particles and connecting constellation lines
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const color = activePalette[p.paletteIdx];
        p.x += p.vx + Math.sin(t + i) * 0.15;
        p.y += p.vy + Math.cos(t + i) * 0.15;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Mouse/touch magnetic attraction & push reaction
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200 && dist > 0.001) {
          p.x += (dx / dist) * 0.8;
          p.y += (dy / dist) * 0.8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Connect nearby nodes
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d2 = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d2 < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - d2 / 120) * 0.18;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchstart', handleTouchStart);
      cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReduced]);

  return (
    <div className="fixed inset-0 pointer-events-auto z-0 overflow-hidden cursor-crosshair">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
