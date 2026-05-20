import * as THREE from 'three';

export function initServicesScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
  camera.position.set(0, 0, 7);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const group = new THREE.Group();
  scene.add(group);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.01, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.2 })
  );
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.008, 8, 120),
    new THREE.MeshBasicMaterial({ color: 0x7b61ff, transparent: true, opacity: 0.18 })
  );
  ring2.rotation.x = Math.PI * 0.55;
  group.add(ring1, ring2);

  const grid = new THREE.GridHelper(12, 20, 0xff4d6d, 0x1a1a22);
  grid.material.transparent = true;
  grid.material.opacity = 0.15;
  grid.rotation.x = Math.PI * 0.5;
  grid.position.y = -1.2;
  scene.add(grid);

  let w = 1;
  let h = 1;
  let mouseX = 0;
  let raf = 0;
  let visible = true;
  let scrollP = 0;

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
    group.rotation.y = t * 0.12 + scrollP * 0.4 + mouseX * 0.2;
    ring1.rotation.z = t * 0.08;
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
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      renderer.dispose();
    },
  };
}
