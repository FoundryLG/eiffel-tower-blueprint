import {
  CircleGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const BACKDROP = 0x0b0a09;

export interface TowerScene {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
}

/** A dim gallery floor with thin gilt rings around the exhibit. */
function addFloor(scene: Scene): void {
  const floor = new Mesh(
    new CircleGeometry(150, 96),
    new MeshStandardMaterial({ color: 0x17130f, roughness: 0.9, metalness: 0.1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.55;
  scene.add(floor);
  for (const [radius, opacity] of [
    [112, 0.5],
    [149, 0.28],
    [196, 0.14],
  ] as const) {
    const ring = new Mesh(
      new RingGeometry(radius, radius + 0.7, 160),
      new MeshBasicMaterial({ color: 0xc9a25c, transparent: true, opacity }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.5;
    scene.add(ring);
  }
}

export function createScene(canvas: HTMLCanvasElement): TowerScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(BACKDROP);

  const camera = new PerspectiveCamera(36, 1, 1, 6000);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.minDistance = 30;

  scene.add(new HemisphereLight(0xf3e6cf, 0x1a1410, 1.1));
  const key = new DirectionalLight(0xffe2b0, 2.6);
  key.position.set(180, 260, 140);
  scene.add(key);
  const fill = new DirectionalLight(0xaebfd6, 0.7);
  fill.position.set(-200, 90, -60);
  scene.add(fill);
  const rim = new DirectionalLight(0xffc878, 1.3);
  rim.position.set(-60, 180, -240);
  scene.add(rim);

  addFloor(scene);

  return { renderer, scene, camera, controls };
}
