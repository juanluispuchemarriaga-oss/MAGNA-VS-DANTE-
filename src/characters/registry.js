import magnaConfig from './magna/config.js';
import danteConfig from './dante/config.js';
import { drawMagna } from './magna/art.js';
import { drawDante } from './dante/art.js';
import { buildMagnaParts } from './magna/parts.js';
import { MAGNA_SKELETON } from './magna/skeleton.js';
import { MAGNA_STATES, MAGNA_ATTACKS } from './magna/animations.js';

export const characters = {
  magna: {
    config: magnaConfig,
    draw: (scene) => {
      drawMagna(scene);
      buildMagnaParts(scene);
    },
    skeleton: MAGNA_SKELETON,
    anims: { states: MAGNA_STATES, attacks: MAGNA_ATTACKS }
  },
  dante: { config: danteConfig, draw: drawDante }
};

export const characterIds = Object.keys(characters);

export function getCharacter(id) {
  return characters[id];
}

export function getConfig(id) {
  return characters[id].config;
}
