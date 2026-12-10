// Interactive 3D Rotating Wireframe & Farm Output Schematic for Ayumah Enterprise
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  let angle = 0;
  const targetSpeed = 0.008;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Parametric egg + bell feeder wireframe rings
  const rings = [
    { y: -0.82, r: 0.34 },
    { y: -0.62, r: 0.58 },
    { y: -0.34, r: 0.68 },
    { y: -0.04, r: 0.69 },
    { y: 0.28, r: 0.62 },
    { y: 0.56, r: 0.48 },
    { y: 0.78, r: 0.3 },
    { y: 0.94, r: 0.12 },
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark =
      document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(239, 243, 241, 0.24)'
      : 'rgba(17, 22, 20, 0.2)';
    const strokeAccent = isDark
      ? 'rgba(227, 168, 30, 0.85)'
      : 'rgba(61, 87, 64, 0.82)';

    const cx = w * 0.76;
    const cy = h * 0.46;
    const scaleY = Math.min(w, h) * 0.36;
    const scaleX = scaleY * 0.9;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 420);
    for (let i = 0; i < rings.length; i++) {
      const { y, r } = rings[i];
      ctx.beginPath();
      ctx.strokeStyle = i === 3 || i === 4 ? strokeAccent : strokeMain;
      const rx = r * scaleX;
      const ry = r * scaleX * 0.24;
      const py = cy - y * scaleY;
      ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const meridians = 12;
    for (let m = 0; m < meridians; m++) {
      const theta = angle + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 3 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < rings.length; i++) {
        const { y, r } = rings[i];
        const px = cx + cosT * r * scaleX;
        const py = cy - y * scaleY + sinT * r * scaleX * 0.24;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
