// OJO: las carpetas tienen los nombres cambiados.
// src/characters/magna/  -> arte y rig de DANTE (corona, pelaje, manto). Su config tiene id 'dante'.
// src/characters/dante/  -> arte de MAGNA (cabello morado, gafas). Su config tiene id 'magna'.
import danteConfig from './magna/config.js';
import magnaConfig from './dante/config.js';
import { drawMagna as drawDanteArt } from './magna/art.js';
import { drawDante as drawMagnaArt } from './dante/art.js';
import { buildMagnaParts as buildDanteParts } from './magna/parts.js';
import { MAGNA_SKELETON as DANTE_SKELETON } from './magna/skeleton.js';
import { MAGNA_STATES as DANTE_STATES, MAGNA_ATTACKS as DANTE_ATTACKS } from './magna/animations.js';

export const characters = {
  magna: {
    config: magnaConfig,
    draw: drawMagnaArt
  },
  dante: {
    config: danteConfig,
    draw: (scene) => {
      drawDanteArt(scene);
      buildDanteParts(scene);
    },
    skeleton: DANTE_SKELETON,
    anims: { states: DANTE_STATES, attacks: DANTE_ATTACKS }
  }
};

export const characterIds = Object.keys(characters);

export function getCharacter(id) {
  return characters[id];
}

export function getConfig(id) {
  return characters[id].config;
}
