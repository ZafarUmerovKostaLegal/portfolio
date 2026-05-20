import * as THREE from 'three';

const COLORS = { accent: 0xff4d6d, purple: 0x7b61ff };

function createRing(radius, tube, color, opacity) {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 24, 120),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  g.add(mesh);
  return g;
}

export function initAboutScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0, 5.2);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const rings = new THREE.Group();
  rings.add(createRing(1.35, 0.018, COLORS.accent, 0.55));
  rings.add(createRing(1.05, 0.012, COLORS.purple, 0.4));
  rings.children[1].rotation.x = Math.PI * 0.42;
  rings.children[1].rotation.y = Math.PI * 0.25;
  scene.add(rings);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42, 1),
    new THREE.MeshBasicMaterial({
      color: COLORS.accent,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    })
  );
  scene.add(core);

  const particles = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) {
    particles[i * 3] = (Math.random() - 0.5) * 5;
    particles[i * 3 + 1] = (Math.random() - 0.5) * 4;
    particles[i * 3 + 2] = (Math.random() - 0.5) * 2 - 1;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(particles, 3));
  const points = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: COLORS.purple,
      size: 0.04,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(points);

  let w = 1;
  let h = 1;
  let mouseX = 0;
  let mouseY = 0;
  let scrollT = 0;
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

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);

  resize();

  const tick = (time) => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const t = time * 0.001;
    rings.rotation.y = t * 0.35 + scrollT * 0.4;
    rings.rotation.x = Math.sin(t * 0.25) * 0.15 + mouseY * 0.12;
    core.rotation.x = t * 0.5;
    core.rotation.y = t * 0.35;
    points.rotation.y = -t * 0.12;
    camera.position.x += (mouseX * 0.35 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 0.2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return {
    setScrollProgress(p) {
      scrollT = p;
    },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      renderer.dispose();
    },
  };
}
