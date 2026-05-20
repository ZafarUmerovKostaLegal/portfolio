import * as THREE from 'three';

const COLORS = [0xff4d6d, 0x7b61ff, 0x31a8ff, 0x00f2ea, 0xff6b6b];

function createFloatingTile(color, w, h) {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, 0.06, 1, 1, 1);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 })
  );
  group.add(mesh, edges);
  return group;
}

export function initToolsScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const root = new THREE.Group();
  scene.add(root);

  const tiles = [];
  const configs = [
    { r: 2.2, y: 0.4, w: 1.1, h: 0.7, speed: 0.35 },
    { r: 2.6, y: -0.3, w: 0.9, h: 0.55, speed: -0.28 },
    { r: 3.0, y: 0.1, w: 1.3, h: 0.8, speed: 0.22 },
    { r: 2.4, y: -0.5, w: 0.75, h: 0.5, speed: 0.4 },
    { r: 3.2, y: 0.55, w: 1.0, h: 0.65, speed: -0.32 },
    { r: 2.8, y: -0.15, w: 0.85, h: 0.6, speed: 0.26 },
  ];

  configs.forEach((cfg, i) => {
    const tile = createFloatingTile(COLORS[i % COLORS.length], cfg.w, cfg.h);
    tile.userData = { ...cfg, angle: (i / configs.length) * Math.PI * 2 };
    root.add(tile);
    tiles.push(tile);
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.012, 8, 200),
    new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.25 })
  );
  ring.rotation.x = Math.PI * 0.48;
  root.add(ring);

  const particles = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    particles[i * 3] = (Math.random() - 0.5) * 14;
    particles[i * 3 + 1] = (Math.random() - 0.5) * 8;
    particles[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(particles, 3));
  const points = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0x7b61ff,
      size: 0.035,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(points);

  let w = 1;
  let h = 1;
  let mouseX = 0;
  let mouseY = 0;
  let scrollP = 0;
  let raf = 0;
  let visible = true;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    w = parent.clientWidth;
    h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  observer.observe(canvas);

  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('resize', resize);
  resize();

  const tick = (time) => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const t = time * 0.001;

    tiles.forEach((tile) => {
      const { r, y, speed, angle } = tile.userData;
      const a = angle + t * speed;
      tile.position.set(Math.cos(a) * r, y + Math.sin(t * 1.5 + angle) * 0.15, Math.sin(a) * r * 0.35);
      tile.lookAt(0, tile.position.y, 0);
      tile.rotation.z = Math.sin(t * 2 + angle) * 0.12;
    });

    root.rotation.y = t * 0.08 + scrollP * 0.5 + mouseX * 0.15;
    root.rotation.x = mouseY * 0.08;
    ring.rotation.z = t * 0.15;
    points.rotation.y = -t * 0.05;

    camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 0.25 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return {
    setScrollProgress(p) {
      scrollP = p;
    },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
