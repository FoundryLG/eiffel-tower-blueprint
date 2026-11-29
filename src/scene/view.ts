/** The 3D view. Loaded on demand so the interface can appear first. */
import { createCameraRig } from "./cameraRig.ts";
import { createScene } from "./createScene.ts";
import { createTower } from "./createTower.ts";
import type { Insets } from "./framing.ts";
import { bindPicking } from "./interaction.ts";
import type { ScreenPoint } from "./interaction.ts";

export interface TowerView {
  setHighlight(hovered: string | null, selected: string | null): void;
  focus(id: string | null): void;
  setInsets(insets: Insets): void;
}

export function startView(options: {
  canvas: HTMLCanvasElement;
  onHover: (id: string | null, at?: ScreenPoint) => void;
  onPick: (id: string | null) => void;
}): TowerView {
  const { canvas } = options;
  // Throws when WebGL is unavailable, before any listeners are attached.
  const { renderer, scene, camera, controls } = createScene(canvas);
  const tower = createTower();
  scene.add(tower.object);
  const rig = createCameraRig(camera, controls, scene, canvas);

  function resize(): void {
    const width = canvas.clientWidth;
    const height = Math.max(canvas.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  bindPicking({
    canvas,
    camera,
    target: tower.pickTarget,
    onHover: options.onHover,
    onPick: options.onPick,
  });

  renderer.setAnimationLoop((now) => {
    rig.update(now);
    renderer.render(scene, camera);
  });

  return {
    setHighlight: (hovered, selected) => tower.setHighlight(hovered, selected),
    focus: (id) => rig.focus(id, id ? tower.boundsOf(id) : null),
    setInsets: (insets) => rig.setInsets(insets),
  };
}
