import * as THREE from 'three';

const HERO_FARM_TEXTURE_URL = '/assets/aistudio/images__6__2d252797.jpeg';

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function initHeroCanvas(
  canvas: HTMLCanvasElement | null,
  scrollProgressRef?: { current: number }
): () => void {
  if (!canvas) return () => {};

  const isSoftwareGl = detectSoftwareGl();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.set(0, 0, 5.4);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
  scene.add(ambientLight);

  const texLoader = new THREE.TextureLoader();
  const farmTexture = texLoader.load(HERO_FARM_TEXTURE_URL);
  farmTexture.colorSpace = THREE.SRGBColorSpace;
  farmTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // Curved segmented photo stage for smooth 3D depth parallax on scroll and pointer
  const planeGeo = new THREE.PlaneGeometry(14.5, 9.2, 24, 16);
  const posAttr = planeGeo.attributes.position;
  const baseZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    // Gentle concave studio curve for 3D perspective depth
    const z = (x * x * 0.012) + (y * y * 0.008) - 0.5;
    posAttr.setZ(i, z);
    baseZ[i] = z;
  }
  planeGeo.computeVertexNormals();

  const planeMat = new THREE.MeshStandardMaterial({
    map: farmTexture,
    roughness: 0.85,
    metalness: 0.0,
  });

  const photoPlane = new THREE.Mesh(planeGeo, planeMat);
  photoPlane.position.set(0.8, 0, -1.2);
  scene.add(photoPlane);

  // Subtle floating feed-dust motes in front of the real farm photo
  const moteCount = 65;
  const moteGeo = new THREE.BufferGeometry();
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = ((i * 73) % 100) / 100 * 10 - 5;
    motePositions[i * 3 + 1] = ((i * 37) % 100) / 100 * 6 - 3;
    motePositions[i * 3 + 2] = ((i * 53) % 100) / 100 * 2.2 - 0.3;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xf4d284,
    size: 0.045,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  let pointerX = 0;
  let pointerY = 0;
  let curRotX = 0;
  let curRotY = 0;
  let curScroll = 0;
  let frameId = 0;
  let contextLost = false;
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const resize = () => {
    const w = Math.max(canvas.clientWidth, 1);
    const h = Math.max(canvas.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const onPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    pointerX = nx * 0.09;
    pointerY = -ny * 0.06;
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);
  resize();

  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  const tick = () => {
    if (contextLost) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    const targetScroll = scrollProgressRef
      ? scrollProgressRef.current
      : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    curScroll = THREE.MathUtils.damp(curScroll, targetScroll, 5, dt);

    curRotX = THREE.MathUtils.damp(curRotX, pointerY, 4.5, dt);
    curRotY = THREE.MathUtils.damp(curRotY, pointerX, 4.5, dt);

    if (!prefersReduced) {
      // Gentle 3D depth motion on the real poultry house photo as the user scrolls
      photoPlane.rotation.y = curRotY + curScroll * 0.08;
      photoPlane.rotation.x = curRotX + curScroll * 0.04;
      photoPlane.position.z = -1.2 + curScroll * 0.9;
      photoPlane.position.x = 0.8 - curScroll * 0.35;

      // Subtle living motion across the feeding floor
      const arr = planeGeo.attributes.position;
      for (let i = 0; i < arr.count; i++) {
        const x = arr.getX(i);
        const y = arr.getY(i);
        const wave = Math.sin(x * 0.45 + elapsed * 1.1) * Math.cos(y * 0.5 + elapsed * 0.8) * 0.035;
        arr.setZ(i, baseZ[i] + wave);
      }
      arr.needsUpdate = true;

      motes.rotation.y = elapsed * 0.03 + curRotY * 0.5;
      motes.position.y = Math.sin(elapsed * 0.4) * 0.12;
    }

    camera.position.set(curRotY * 1.4, -curRotX * 1.1, 5.4 - curScroll * 0.65);
    camera.lookAt(0.4, 0, -1.2);

    renderer.render(scene, camera);

    if (!prefersReduced) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }
  };

  if (prefersReduced) {
    renderer.render(scene, camera);
  } else {
    tick();
  }

  return () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    planeGeo.dispose();
    planeMat.dispose();
    farmTexture.dispose();
    moteGeo.dispose();
    moteMat.dispose();
    renderer.dispose();
  };
}
