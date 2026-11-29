/** Pan and zoom state for the drawing viewer. Offsets are from the stage centre. */
export interface Transform {
  scale: number;
  x: number;
  y: number;
}

export const FIT: Transform = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 8;

/** Zoom by `factor`, keeping the content under `point` (from the stage centre) still. */
export function zoomAt(state: Transform, factor: number, point = { x: 0, y: 0 }): Transform {
  const scale = Math.min(MAX_SCALE, Math.max(1, state.scale * factor));
  if (scale === 1) return FIT;
  const ratio = scale / state.scale;
  return {
    scale,
    x: point.x - (point.x - state.x) * ratio,
    y: point.y - (point.y - state.y) * ratio,
  };
}

/** Move the drawing, without letting it leave the stage. */
export function panBy(
  state: Transform,
  dx: number,
  dy: number,
  stage: { width: number; height: number },
): Transform {
  const limitX = (stage.width * (state.scale - 1)) / 2;
  const limitY = (stage.height * (state.scale - 1)) / 2;
  const clamp = (value: number, limit: number): number => Math.min(limit, Math.max(-limit, value));
  return { scale: state.scale, x: clamp(state.x + dx, limitX), y: clamp(state.y + dy, limitY) };
}
