import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { OrbitControls } from '../src/components/OrbitControls';
import { applyOrbitCommand, orbitShortcut, orbitScale } from '../src/engine/orbit';
import type { CameraMode } from '../src/types/fractal';

const view = { cameraMode: 'orbit' as CameraMode, zoom: 3.5, rotX: -1, rotY: 0.6, autoRotate: false, renderStyle: 'xray' };
const frame = { zoom: 3.5, rotX: 0.4, rotY: 0.25 };

test('closer moves toward the object, farther reverses it, limits match wheel and pinch', () => {
  const closer = applyOrbitCommand(view, 'closer', frame);
  assert.equal(closer.zoom, 2.8);
  assert.equal(orbitScale(3.5, closer.zoom), '1,25×');
  assert.deepEqual(applyOrbitCommand(closer, 'farther', frame), view);
  assert.equal(applyOrbitCommand({ ...view, zoom: 0.011 }, 'closer', frame).zoom, 0.01);
  assert.equal(applyOrbitCommand({ ...view, zoom: 99 }, 'farther', frame).zoom, 100);
});

test('return uses the current scene distance and canonical orientation, preserving style and stopped spin', () => {
  const moved = { ...view, zoom: 0.25 };
  const home = applyOrbitCommand(moved, 'home', { ...frame, zoom: 2.65 });
  assert.deepEqual(home, { cameraMode: 'orbit', zoom: 2.65, rotX: 0.4, rotY: 0.25, autoRotate: false, renderStyle: 'xray' });
  assert.equal(orbitScale(2.65, home.zoom), '1×');
  assert.equal(applyOrbitCommand(moved, 'home', { ...frame, zoom: NaN }).zoom, 3.2);
  assert.deepEqual(applyOrbitCommand(moved, 'spin', frame), { ...moved, autoRotate: true });
  assert.equal(moved.zoom, 0.25);
});

test('atlas views retain their own orientation when restored', () => {
  const home = applyOrbitCommand(view, 'home', { zoom: 3, rotX: 0.5, rotY: 0.3 });
  assert.deepEqual(home, { ...view, zoom: 3, rotX: 0.5, rotY: 0.3 });
});

test('camera shortcuts accept both keyboard layouts and leave browser zoom, save and reload alone', () => {
  const key = { key: 'r', ctrlKey: false, metaKey: false, altKey: false };
  const shortcut = (event: typeof key) => orbitShortcut(event, true, 'orbit');
  assert.equal(shortcut(key), 'home');
  assert.equal(shortcut({ ...key, key: 'К' }), 'home');
  assert.equal(shortcut({ ...key, key: 'ы' }), 'spin');
  assert.equal(shortcut({ ...key, key: '+' }), 'closer');
  assert.equal(shortcut({ ...key, key: '-' }), 'farther');
  for (const value of ['r', 's', '+', '-']) {
    assert.equal(shortcut({ ...key, key: value, ctrlKey: true }), null);
    assert.equal(shortcut({ ...key, key: value, metaKey: true }), null);
  }
  assert.equal(shortcut({ ...key, key: 'ArrowRight' }), null);
});

test('hidden or non-orbit controls ignore zoom, spin and home, including Russian keys', () => {
  for (const key of ['+', '=', '-', 'R', 'К', 'S', 'Ы']) {
    const event = { key, ctrlKey: false, metaKey: false, altKey: false };
    assert.equal(orbitShortcut(event, false, 'orbit'), null);
    assert.equal(orbitShortcut(event, true, 'flyThrough'), null);
    assert.equal(orbitShortcut(event, true, 'goldenSpiral'), null);
    assert.ok(orbitShortcut(event, true, 'kelvinInvert'));
  }
});

test('F toggles the latest controlled mode in both directions and ignores overlay input', () => {
  const key = { key: 'F', ctrlKey: false, metaKey: false, altKey: false };
  assert.equal(orbitShortcut(key, false, 'orbit'), null);
  assert.equal(orbitShortcut(key, false, 'flyThrough'), null);
  const enter = orbitShortcut(key, true, view.cameraMode);
  assert.equal(enter, 'flight');
  const flight = applyOrbitCommand(view, enter, frame);
  assert.deepEqual(flight, { ...view, cameraMode: 'flyThrough' });
  const latest = { ...flight, renderStyle: 'solid' };
  const leave = orbitShortcut({ ...key, key: 'а' }, true, latest.cameraMode);
  assert.equal(leave, 'flight');
  assert.deepEqual(applyOrbitCommand(latest, leave, frame), { ...view, renderStyle: 'solid' });
});

test('orbit controls expose current scale, spin state and only valid zoom actions', () => {
  const controls = (zoom: number, autoRotate: boolean) => renderToStaticMarkup(createElement(OrbitControls, {
    zoom, homeZoom: 3.5, autoRotate, onCommand() {},
  }));
  const close = controls(0.01, false);
  assert.match(close, /role="status">Масштаб 350×/);
  assert.match(close, /id="orbit-spin"[^>]+aria-pressed="false"/);
  assert.match(close, /id="orbit-closer"[^>]+disabled/);
  assert.doesNotMatch(close, /id="orbit-farther"[^>]+disabled/);
  const far = controls(100, true);
  assert.match(far, /id="orbit-spin"[^>]+aria-pressed="true"/);
  assert.match(far, /id="orbit-farther"[^>]+disabled/);
  assert.doesNotMatch(far, /id="orbit-closer"[^>]+disabled/);
});
