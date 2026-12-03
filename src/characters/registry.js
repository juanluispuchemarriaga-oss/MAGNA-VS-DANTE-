import magnaConfig from './magna/config.js';
import danteConfig from './dante/config.js';
import { drawMagna } from './magna/art.js';
import { drawDante } from './dante/art.js';

export const characters = {
  magna: { config: magnaConfig, draw: drawMagna },
  dante: { config: danteConfig, draw: drawDante }
};

export const characterIds = Object.keys(characters);

export function getCharacter(id) {
  return characters[id];
}

export function getConfig(id) {
  return characters[id].config;
}
