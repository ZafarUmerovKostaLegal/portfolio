import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TITANIUM = 0x5c5c62;
const GLASS_BACK = 0x121218;
const MODULE = 0x25252c;

export function createIphone16ProMax() {
  const device = new THREE.Group();

  const W = 1.38;
  const H = 3.02;
  const D = 0.11;
  const R = 0.14;

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: TITANIUM,
    metalness: 0.96,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    reflectivity: 1,
  });

  const frame = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 8, R), titaniumMat);
  device.add(frame);

  const edgeHighlight = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.006, H + 0.006, D + 0.004, 8, R),
    new THREE.MeshPhysicalMaterial({
      color: 0x9a9aa0,
      metalness: 1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.35,
    })
  );
  device.add(edgeHighlight);

  const backGlass = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.94, H * 0.965, 0.018, 6, R * 0.85),
    new THREE.MeshPhysicalMaterial({
      color: GLASS_BACK,
      metalness: 0.65,
      roughness: 0.28,
      clearcoat: 0.4,
    })
  );
  backGlass.position.z = D * 0.48;
  device.add(backGlass);

  const plateau = new THREE.Mesh(
    new RoundedBoxGeometry(0.74, 0.8, 0.05, 5, 0.1),
    new THREE.MeshPhysicalMaterial({
      color: MODULE,
      metalness: 0.9,
      roughness: 0.22,
    })
  );
  plateau.position.set(0, 0.88, D * 0.5 + 0.028);
  device.add(plateau);

  const lensGlows = [];
  const mainLenses = [];

  const lensLayout = [
    { x: 0, y: 1.02, r: 0.1, label: 'tele' },
    { x: -0.2, y: 0.74, r: 0.095, label: 'main' },
    { x: 0.2, y: 0.74, r: 0.095, label: 'ultra' },
  ];

  lensLayout.forEach((cfg, i) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(cfg.r * 0.72, cfg.r * 1.05, 32),
      new THREE.MeshStandardMaterial({ color: 0x1a1a22, metalness: 0.8, roughness: 0.3 })
    );
    ring.position.set(cfg.x, cfg.y, D * 0.5 + 0.052);
    device.add(ring);

    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(cfg.r * 0.72, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x0a0a12,
        metalness: 0.6,
        roughness: 0.15,
        emissive: i === 1 ? 0x7b61ff : 0x1a1a28,
        emissiveIntensity: i === 1 ? 0.35 : 0.08,
      })
    );
    lens.position.set(cfg.x, cfg.y, D * 0.5 + 0.055);
    device.add(lens);
    mainLenses.push(lens);

    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(cfg.r * 1.15, 32),
      new THREE.MeshBasicMaterial({
        color: i === 1 ? 0x7b61ff : 0x333344,
        transparent: true,
        opacity: i === 1 ? 0.18 : 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.position.set(cfg.x, cfg.y, D * 0.5 + 0.048);
    device.add(glow);
    lensGlows.push(glow);
  });

  const lidar = new THREE.Mesh(
    new THREE.CircleGeometry(0.04, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x222230, metalness: 0.9, roughness: 0.2 })
  );
  lidar.position.set(0.34, 0.98, D * 0.5 + 0.054);
  device.add(lidar);

  const flash = new THREE.Mesh(
    new THREE.CircleGeometry(0.035, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff8f0 })
  );
  flash.position.set(-0.34, 0.98, D * 0.5 + 0.054);
  device.add(flash);

  const logo = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 8, 40),
    new THREE.MeshStandardMaterial({
      color: 0x888890,
      metalness: 0.95,
      roughness: 0.3,
      transparent: true,
      opacity: 0.55,
    })
  );
  logo.position.set(0, -0.35, D * 0.5 + 0.02);
  device.add(logo);

  const screen = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.9, H * 0.94, 0.012, 6, R * 0.7),
    new THREE.MeshPhysicalMaterial({
      color: 0x050508,
      metalness: 0.2,
      roughness: 0.05,
      emissive: 0x0a0a14,
      emissiveIntensity: 0.15,
    })
  );
  screen.position.z = -D * 0.48;
  device.add(screen);

  const dynamicIsland = new THREE.Mesh(
    new RoundedBoxGeometry(0.38, 0.1, 0.015, 4, 0.05),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  dynamicIsland.position.set(0, 1.22, -D * 0.48 - 0.008);
  device.add(dynamicIsland);

  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0x6e6e74,
    metalness: 0.9,
    roughness: 0.25,
  });

  const actionBtn = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.22, 0.03, 2, 0.02), buttonMat);
  actionBtn.position.set(-W * 0.5 - 0.018, 0.35, 0);
  actionBtn.rotation.z = Math.PI / 2;
  device.add(actionBtn);

  const cameraControl = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.38, 0.028, 2, 0.015), buttonMat);
  cameraControl.position.set(W * 0.5 + 0.016, -0.05, 0);
  cameraControl.rotation.z = Math.PI / 2;
  device.add(cameraControl);

  const volUp = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.025), buttonMat);
  volUp.position.set(-W * 0.5 - 0.014, 0.75, 0);
  device.add(volUp);

  const volDown = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.025), buttonMat);
  volDown.position.set(-W * 0.5 - 0.014, 0.55, 0);
  device.add(volDown);

  device.rotation.set(-0.08, -0.32, 0.04);

  return { device, mainLenses, lensGlows, primaryLens: mainLenses[1] };
}
