import * as THREE from 'three';
import { applyPhoneBodyColor, fitModelToAnchor, loadIphoneGlb } from './loadIphoneGlb.js';

const COLORS = {
  accent: 0xff4d6d,
  purple: 0x7b61ff,
  white: 0xe8e8f0,
};

function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function createOrbitRing(radius, tube, color, opacity) {
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 32, 160),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  pivot.add(mesh);
  return { pivot, mesh };
}

function createStarfield(count = 550) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(COLORS.accent);
  const c2 = new THREE.Color(COLORS.purple);
  const c3 = new THREE.Color(0xffffff);

  for (let i = 0; i < count; i++) {
    const r = 6 + Math.random() * 14;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
    positions[i * 3 + 2] = r * Math.cos(phi) * 0.5 - 2;

    const mix = Math.random();
    const col = mix < 0.45 ? c1 : mix < 0.8 ? c2 : c3;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
}

export function initHeroScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 0.15, 9);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  scene.add(new THREE.HemisphereLight(0xe8e8f0, 0x1a1a22, 0.55));

  const keyLight = new THREE.PointLight(COLORS.accent, 2.8, 30);
  keyLight.position.set(6, 3, 8);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(COLORS.purple, 2.4, 30);
  fillLight.position.set(-5, -2, 7);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
  rimLight.position.set(2, 5, 4);
  scene.add(rimLight);

  const stars = createStarfield();
  scene.add(stars);

  const phoneAnchor = new THREE.Group();
  scene.add(phoneAnchor);

  const phoneLight = new THREE.PointLight(0xffffff, 1.6, 12);
  phoneLight.position.set(0, 0, 4);
  phoneAnchor.add(phoneLight);

  const phoneHolder = new THREE.Group();
  phoneHolder.scale.setScalar(0.001);
  phoneAnchor.add(phoneHolder);

  loadIphoneGlb()
    .then((model) => {
      applyPhoneBodyColor(model);
      fitModelToAnchor(model);
      phoneHolder.add(model);
      phoneHolder.userData.loaded = true;
    })
    .catch((err) => {
      console.error('[hero] Не удалось загрузить iphone_16_pro_max.glb:', err);
    });

  const ringOuter = createOrbitRing(3.55, 0.013, COLORS.white, 0.3);
  ringOuter.pivot.rotation.set(Math.PI / 2, 0, 0);
  phoneAnchor.add(ringOuter.pivot);

  const ringMid = createOrbitRing(2.85, 0.016, COLORS.purple, 0.4);
  ringMid.pivot.rotation.set(1.05, 0.55, 0.2);
  phoneAnchor.add(ringMid.pivot);

  const ringInner = createOrbitRing(2.05, 0.014, COLORS.accent, 0.48);
  ringInner.pivot.rotation.set(Math.PI / 2, 0.35, 0);
  phoneAnchor.add(ringInner.pivot);

  const lookAt = new THREE.Vector3();

  const state = {
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    scroll: 0,
    smoothScroll: 0,
    phoneOffsetX: 2.2,
    phoneLoaded: false,
    phoneLoadT: 0,
  };

  const onMouseMove = (e) => {
    state.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    state.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });

  const clock = new THREE.Clock();
  let animId;
  const startTime = clock.getElapsedTime();

  function updateLayout() {
    const w = window.innerWidth;
    state.phoneOffsetX = w < 768 ? 0 : w < 1100 ? 1.2 : 2.3;
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
    updateLayout();
  }

  resize();
  window.addEventListener('resize', resize);

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    const introE = easeOutCubic(Math.min(1, (t - startTime) / 2));

    if (phoneHolder.userData.loaded && !state.phoneLoaded) {
      state.phoneLoaded = true;
      state.phoneLoadT = t;
    }

    let phoneScale = 0.001;
    if (state.phoneLoaded) {
      const loadE = easeOutCubic(Math.min(1, (t - state.phoneLoadT) / 1.2));
      phoneScale = loadE;
    }

    state.smoothMouseX = damp(state.smoothMouseX, state.mouseX, 4, dt);
    state.smoothMouseY = damp(state.smoothMouseY, state.mouseY, 4, dt);
    state.smoothScroll = damp(state.smoothScroll, state.scroll, 3.5, dt);

    const scroll = state.smoothScroll;
    const mx = state.smoothMouseX;
    const my = state.smoothMouseY;

    const floatY = Math.sin(t * 0.65) * 0.12 + Math.sin(t * 1.05) * 0.04;
    const floatX = Math.sin(t * 0.42) * 0.05;

    phoneAnchor.position.set(
      state.phoneOffsetX + floatX + mx * 0.25 + scroll * 1,
      floatY - scroll * 1.6,
      -scroll * 2.2
    );
    phoneAnchor.scale.setScalar(0.75 + introE * 0.25);
    phoneHolder.scale.setScalar(phoneScale);

    phoneHolder.rotation.x = my * 0.14 + Math.cos(t * 0.38) * 0.035 + scroll * 0.2;
    phoneHolder.rotation.y = -0.32 + mx * 0.22 + Math.sin(t * 0.32) * 0.06 + scroll * 0.5;
    phoneHolder.rotation.z = 0.04 + Math.sin(t * 0.25) * 0.025 + mx * 0.04;

    phoneAnchor.rotation.x = my * 0.04 + scroll * 0.08;
    phoneAnchor.rotation.y = mx * 0.06 + scroll * 0.15;

    const speed = 1 + scroll * 2.2;

    ringOuter.pivot.rotation.z += dt * 0.14 * speed;
    ringOuter.pivot.scale.setScalar((0.9 + introE * 0.1) * (1 + scroll * 0.12));

    ringMid.pivot.rotation.y += dt * 0.1 * speed;
    ringMid.pivot.rotation.z -= dt * 0.12 * speed;
    ringMid.pivot.scale.setScalar((0.92 + introE * 0.08) * (1 + scroll * 0.1));

    ringInner.pivot.rotation.x += dt * 0.18 * speed;
    ringInner.pivot.scale.setScalar(1 + Math.sin(t * 0.85) * 0.03);

    stars.rotation.y = t * 0.016 + mx * 0.035;
    stars.rotation.x = my * 0.018;
    stars.position.set(mx * 0.25, my * 0.15, 0);

    keyLight.position.x = 6 + Math.sin(t * 0.65) * 1.2;
    fillLight.position.y = -2 + Math.cos(t * 0.5) * 1.5;

    const camTargetX = state.phoneOffsetX + scroll * 0.5;
    camera.position.x = damp(camera.position.x, camTargetX * 0.15 + mx * 0.5, 3, dt);
    camera.position.y = damp(camera.position.y, 0.15 + my * 0.3 - scroll * 0.4, 3, dt);
    camera.position.z = damp(camera.position.z, 9 - scroll * 1.8, 3, dt);

    lookAt.copy(phoneAnchor.position);
    lookAt.y *= 0.6;
    camera.lookAt(lookAt);

    renderer.render(scene, camera);
  }

  animate();

  return {
    destroy() {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
    setScrollProgress(v) {
      state.scroll = Math.min(1, Math.max(0, v));
    },
  };
}
