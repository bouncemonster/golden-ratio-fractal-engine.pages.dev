import type { CameraMode, FractalParams } from '../types/fractal';

export const DEFAULT_ORBIT = { zoom: 3.2, rotX: 0.4, rotY: 0.25 };
export type OrbitHome = typeof DEFAULT_ORBIT;
export const MIN_DISTANCE = 0.01;
export const MAX_DISTANCE = 100;
export type OrbitCommand = 'closer' | 'farther' | 'home' | 'spin' | 'flight';
type Orbit = Pick<FractalParams, 'cameraMode' | 'zoom' | 'rotX' | 'rotY' | 'autoRotate'>;

export function cameraDistance(value: number): number {
  return Number.isFinite(value) && value > 0
    ? Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, value))
    : DEFAULT_ORBIT.zoom;
}

// The shader consumes a camera distance. Moving closer decreases that value.
export function applyOrbitCommand<T extends Orbit>(view: T, action: OrbitCommand, home: OrbitHome): T {
  switch (action) {
    case 'flight': return { ...view, cameraMode: view.cameraMode === 'flyThrough' ? 'orbit' : 'flyThrough' };
    case 'home': return { ...view, rotX: home.rotX, rotY: home.rotY, zoom: cameraDistance(home.zoom) };
    case 'spin': return { ...view, autoRotate: !view.autoRotate };
    case 'closer': return { ...view, zoom: cameraDistance(view.zoom / 1.25) };
    case 'farther': return { ...view, zoom: cameraDistance(view.zoom * 1.25) };
  }
}

const scaleFormat = new Intl.NumberFormat('ru-RU', { maximumSignificantDigits: 3, useGrouping: false });

export function orbitScale(homeZoom: number, zoom: number): string {
  return scaleFormat.format(cameraDistance(homeZoom) / cameraDistance(zoom)) + '×';
}

export function hasOrbitControls(mode: CameraMode): boolean {
  return mode === 'orbit' || mode === 'kelvinInvert';
}

export function orbitShortcut(
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>,
  cameraEnabled: boolean,
  mode: CameraMode,
): OrbitCommand | null {
  if (!cameraEnabled || event.ctrlKey || event.metaKey || event.altKey) return null;
  // Flight must remain reversible even though the orbit toolbar is hidden in flight.
  if (/^[fа]$/i.test(event.key)) return 'flight';
  if (!hasOrbitControls(mode)) return null;
  switch (event.key.toLowerCase()) {
    case 's': case 'ы': return 'spin';
    case 'r': case 'к': return 'home';
    case '+': case '=': return 'closer';
    case '-': return 'farther';
    default: return null;
  }
}
