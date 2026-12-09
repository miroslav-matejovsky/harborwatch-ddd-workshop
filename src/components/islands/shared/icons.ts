/**
 * The same SVG files as the Astro Icon component, inlined for Svelte islands (?raw keeps one source of truth).
 */
import bookOpen from '@/assets/icons/book-open.svg?raw';
import radar from '@/assets/icons/radar.svg?raw';
import waypoints from '@/assets/icons/waypoints.svg?raw';
import shieldAlert from '@/assets/icons/shield-alert.svg?raw';
import cctv from '@/assets/icons/cctv.svg?raw';
import radio from '@/assets/icons/radio.svg?raw';
import folderOpen from '@/assets/icons/folder-open.svg?raw';
import layers from '@/assets/icons/layers.svg?raw';
import wrench from '@/assets/icons/wrench.svg?raw';
import heartPulse from '@/assets/icons/heart-pulse.svg?raw';
import landPlot from '@/assets/icons/land-plot.svg?raw';
import keyRound from '@/assets/icons/key-round.svg?raw';
import stamp from '@/assets/icons/stamp.svg?raw';
import ship from '@/assets/icons/ship.svg?raw';
import check from '@/assets/icons/check.svg?raw';
import ban from '@/assets/icons/ban.svg?raw';
import reset from '@/assets/icons/rotate-ccw.svg?raw';
import question from '@/assets/icons/message-circle-question.svg?raw';
import eye from '@/assets/icons/eye.svg?raw';
import arrowRight from '@/assets/icons/arrow-right.svg?raw';
import arrowLeft from '@/assets/icons/arrow-left.svg?raw';
import alert from '@/assets/icons/triangle-alert.svg?raw';
import sticky from '@/assets/icons/sticky-note.svg?raw';

const raw: Record<string, string> = {
  ledger: bookOpen,
  radar,
  trail: waypoints,
  shield: shieldAlert,
  camera: cctv,
  radio,
  folder: folderOpen,
  layers,
  wrench,
  heartbeat: heartPulse,
  polygon: landPlot,
  key: keyRound,
  stamp,
  ship,
  check,
  ban,
  reset,
  question,
  eye,
  'arrow-right': arrowRight,
  'arrow-left': arrowLeft,
  alert,
  sticky,
};

/** SVG markup with a size and aria-hidden, ready for {@html}. */
export function iconSvg(name: string, size = '1.2em'): string {
  const svg = raw[name] ?? raw['sticky'] ?? '';
  return svg.replace('<svg', `<svg width="${size}" height="${size}" aria-hidden="true" focusable="false" class="hw-i"`);
}

/** Inner vector shapes of an icon (for embedding inside a nested 24×24 <svg> inside SVG diagrams). */
export function iconInnerSvg(name: string): string {
  const svg = raw[name] ?? raw['sticky'] ?? '';
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}
