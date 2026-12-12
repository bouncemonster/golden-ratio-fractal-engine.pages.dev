import React from 'react';
import { Minus, Orbit, Plus, Scan } from 'lucide-react';
import { MAX_DISTANCE, MIN_DISTANCE, orbitScale, type OrbitCommand } from '../engine/orbit';

interface OrbitControlsProps {
  zoom: number;
  homeZoom: number;
  autoRotate: boolean;
  onCommand: (command: OrbitCommand) => void;
}

const button = 'flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ' +
  'transition-colors duration-200 hover:bg-neutral-800 hover:text-white focus-visible:outline-2 ' +
  'focus-visible:outline-brand-bright focus-visible:-outline-offset-2 disabled:opacity-40 disabled:cursor-default';

export const OrbitControls = React.memo(function OrbitControls({ zoom, homeZoom, autoRotate, onCommand }: OrbitControlsProps) {
  const scale = orbitScale(homeZoom, zoom);
  return (
    <div id="orbit-controls" role="group" aria-label="Камера" aria-controls="fractal-canvas"
      className="safe-t safe-l absolute left-3 top-3 z-20 flex cursor-default items-center rounded-xl
        border border-neutral-700 bg-surface-deep/90 p-0.5 text-neutral-200 shadow-lg backdrop-blur-md sm:left-4 sm:top-4">
      <button type="button" className={button} id="orbit-farther" aria-label="Отдалить" title="Отдалить (−)"
        disabled={zoom >= MAX_DISTANCE} onClick={() => onCommand('farther')}>
        <Minus size={17} aria-hidden="true" />
      </button>
      <button type="button" className={button + ' w-20 font-mono text-brand-warm'} id="orbit-home"
        aria-label={`Вернуть исходный ракурс. Масштаб ${scale}`} aria-keyshortcuts="R"
        title="Вернуть исходный ракурс (R)" onClick={() => onCommand('home')}>
        <Scan size={16} aria-hidden="true" />
        <span className="flex flex-col items-center leading-4">
          <span id="orbit-scale">{scale}</span>
          <span className="font-sans font-normal text-neutral-300">Сброс</span>
        </span>
      </button>
      <button type="button" className={button} id="orbit-closer" aria-label="Приблизить" title="Приблизить (+)"
        disabled={zoom <= MIN_DISTANCE} onClick={() => onCommand('closer')}>
        <Plus size={17} aria-hidden="true" />
      </button>
      <span className="mx-1 h-5 w-px bg-neutral-700" aria-hidden="true" />
      <button type="button" id="orbit-spin" aria-label="Автовращение камеры" aria-keyshortcuts="S"
        aria-pressed={autoRotate} title={autoRotate ? 'Остановить вращение (S)' : 'Включить вращение (S)'}
        className={button + ' group px-2.5 aria-pressed:bg-brand/15 aria-pressed:text-brand-warm'}
        onClick={() => onCommand('spin')}>
        <Orbit size={17} aria-hidden="true" className="min-[368px]:hidden lg:block" />
        <span className="hidden min-[368px]:inline">Вращение</span>
        <span aria-hidden="true" className="flex h-3.5 w-6 items-center rounded-full bg-neutral-600 p-0.5 group-aria-pressed:bg-brand">
          <span className="size-2.5 rounded-full bg-white transition-transform duration-200 ease-out
            group-aria-pressed:translate-x-2.5 group-aria-pressed:bg-surface-deep motion-reduce:transition-none" />
        </span>
      </button>
      <span className="sr-only" role="status">Масштаб {scale}</span>
    </div>
  );
});
