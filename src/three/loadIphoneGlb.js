import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const IPHONE_GLB_URL = new URL(
  '../../assets/iphone_16_pro_max.glb',
  import.meta.url
).href;

/** Natural Titanium — светлый металл, хорошо читается на тёмном фоне */
export const IPHONE_BODY_COLOR = 0x9a9690;

/** Тёмные грани корпуса (материал ereve в GLB) */
const IPHONE_EDGE_COLOR = 0x6e6b66;

const SKIP_MATERIALS = new Set([
  'kamera',
  'kamera1',
  'kamera2',
  'lens',
  'glass',
  'cam_materyal',
  'flas',
  'wallpaper',
  'screw',
]);

const BODY_MATERIALS = {
  ana_renk: IPHONE_BODY_COLOR,
  logo: IPHONE_BODY_COLOR,
  ereve: IPHONE_EDGE_COLOR,
};

function createTitaniumMaterial(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.35,
  });
}

/**
 * Перекрашивает корпус по именам материалов Sketchfab-модели.
 * @param {THREE.Object3D} root
 * @param {number} [bodyHex=IPHONE_BODY_COLOR]
 */
export function applyPhoneBodyColor(root, bodyHex = IPHONE_BODY_COLOR) {
  const colors = { ...BODY_MATERIALS, ana_renk: bodyHex, logo: bodyHex };

  root.traverse((child) => {
    if (!child.isMesh) return;

    const mats = Array.isArray(child.material) ? child.material : [child.material];

    mats.forEach((mat, index) => {
      if (!mat) return;
      const name = (mat.name || '').toLowerCase();
      if (SKIP_MATERIALS.has(name)) return;

      const hex = colors[name];
      if (!hex) return;

      const next = createTitaniumMaterial(hex);
      if (Array.isArray(child.material)) child.material[index] = next;
      else child.material = next;
    });
  });
}

/**
 * @param {THREE.Object3D} root
 * @param {{ targetHeight?: number, rotation?: { x?: number, y?: number, z?: number } }} [opts]
 */
export function fitModelToAnchor(root, opts = {}) {
  const { targetHeight = 3.2, rotation = { x: -0.08, y: -0.32, z: 0.04 } } = opts;

  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetHeight / maxDim;

  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);

  const fitted = new THREE.Box3().setFromObject(root);
  const center = fitted.getCenter(new THREE.Vector3());
  root.position.sub(center);

  root.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);

  root.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
  });

  return root;
}

export function loadIphoneGlb() {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(IPHONE_GLB_URL, (gltf) => resolve(gltf.scene), undefined, reject);
  });
}
