import * as THREE from 'three';

const NODE_COLORS = [0xff4d6d, 0xff9f43, 0x7b61ff, 0x31a8ff, 0x00f2ea, 0xff4d6d];

export function initProcessScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.set(0, 0.2, 8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const root = new THREE.Group();
  scene.add(root);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.012, 12, 180),
    new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.22 })
  );
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.01, 10, 140),
    new THREE.MeshBasicMaterial({ color: 0x7b61ff, transparent: true, opacity: 0.2 })
  );
  ring2.rotation.x = Math.PI * 0.48;
  ring2.rotation.y = Math.PI * 0.2;
  root.add(ring1, ring2);

  const nodes = NODE_COLORS.map((color, i) => {
    const angle = (i / NODE_COLORS.length) * Math.PI * 2 - Math.PI * 0.5;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 16, 16),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
    mesh.userData = { angle, y: (i - 2.5) * 0.55 };
    root.add(mesh);
    return mesh;
  });

  const pathCurve = new THREE.CatmullRomCurve3(
    nodes.map((_, i) => {
      const a = (i / (nodes.length - 1)) * Math.PI * 1.2 - Math.PI * 0.6;
      return new THREE.Vector3(Math.sin(a) * 2.2, (i - 2.5) * 0.7, Math.cos(a) * 0.8);
    })
  );
  const pathGeo = new THREE.TubeGeometry(pathCurve, 64, 0.008, 8, false);
  const pathMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.12,
  });
  const path = new THREE.Mesh(pathGeo, pathMat);
  root.add(path);

  let w = 1;
  let h = 1;
  let mouseX = 0;
  let mouseY = 0;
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
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);

  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('resize', resize);
  resize();

  const tick = (time) => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const t = time * 0.001;
    root.rotation.y = t * 0.1 + scrollP * 0.55 + mouseX * 0.18;
    root.rotation.x = mouseY * 0.08 + scrollP * 0.12 - 0.15;
    ring1.rotation.z = t * 0.06;

    nodes.forEach((node, i) => {
      const { angle, y } = node.userData;
      const a = angle + t * 0.15 + scrollP * 0.3;
      const pulse = 1 + Math.sin(t * 2 + i) * 0.15;
      node.position.set(Math.cos(a) * 2.1 * pulse, y + Math.sin(t + i) * 0.08, Math.sin(a) * 1.1);
      node.scale.setScalar(0.9 + scrollP * 0.2);
    });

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
      pathGeo.dispose();
      pathMat.dispose();
    },
  };
}
