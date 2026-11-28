import {
  Color,
  DirectionalLight,
  GridHelper,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export interface TowerScene {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
}

export function createScene(canvas: HTMLCanvasElement): TowerScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x14181d, 1);

  const scene = new Scene();
  scene.background = new Color(0x14181d);

  const camera = new PerspectiveCamera(40, 1, 0.1, 2500);
  camera.position.set(430, 200, 430);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 155, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 24;
  controls.maxDistance = 760;
  controls.update();

  scene.add(new HemisphereLight(0xd7e4ef, 0x3c342c, 0.85));
  const key = new DirectionalLight(0xfff1dc, 1.7);
  key.position.set(140, 220, 90);
  scene.add(key);
  const fill = new DirectionalLight(0xc5d7e8, 0.45);
  fill.position.set(-160, 80, -120);
  scene.add(fill);

  const grid = new GridHelper(360, 18, 0x3c434c, 0x2a3038);
  scene.add(grid);

  function resize(): void {
    const width = canvas.clientWidth;
    const height = Math.max(canvas.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener("resize", resize);

  return { renderer, scene, camera, controls };
}
