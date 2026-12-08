// Coordenadas en píxeles de textura, relativas a los pies (y negativa = arriba).
// x, y de cada hueso = distancia desde la articulación del padre, en el marco del padre.
// ox, oy = articulación dentro de su propia textura (0 a 1).
// Rotación en grados: positivo = la parte baja de la pieza va hacia atrás
// (mirando a la derecha). Negativo = hacia adelante.
export const MAGNA_SKELETON = {
  scale: 0.6,
  bones: [
    // Raíz: el torso gira sobre la cintura. Los pies quedan en y = 0.
    { name: 'hip', key: 'magna-torso', parent: null, x: 0, y: -240, ox: 70 / 140, oy: 165 / 200, z: 5 },

    { name: 'cape', key: 'magna-cape', parent: 'hip', x: 0, y: -140, ox: 0.5, oy: 8 / 400, z: 0 },
    { name: 'fur', key: 'magna-fur', parent: 'hip', x: 0, y: -135, ox: 0.5, oy: 0.55, z: 8 },
    { name: 'head', key: 'magna-head', parent: 'hip', x: 0, y: -157, ox: 55 / 110, oy: 132 / 150, z: 9 },

    // Brazo lejano (detrás del torso)
    { name: 'armFar', key: 'magna-upperArmFar', parent: 'hip', x: -10, y: -130, ox: 0.5, oy: 16 / 110, z: 3 },
    { name: 'foreFar', key: 'magna-forearmFar', parent: 'armFar', x: 0, y: 74, ox: 0.5, oy: 14 / 110, z: 4 },

    // Brazo cercano (delante)
    { name: 'arm', key: 'magna-upperArm', parent: 'hip', x: 10, y: -130, ox: 0.5, oy: 16 / 110, z: 10 },
    { name: 'fore', key: 'magna-forearm', parent: 'arm', x: 0, y: 74, ox: 0.5, oy: 14 / 110, z: 11 },

    // Pierna lejana
    { name: 'thighFar', key: 'magna-thighFar', parent: 'hip', x: -8, y: 20, ox: 0.5, oy: 14 / 130, z: 2 },
    { name: 'shinFar', key: 'magna-shinFar', parent: 'thighFar', x: 0, y: 100, ox: 30 / 64, oy: 10 / 130, z: 1 },

    // Pierna cercana
    { name: 'thigh', key: 'magna-thigh', parent: 'hip', x: 8, y: 20, ox: 0.5, oy: 14 / 130, z: 6 },
    { name: 'shin', key: 'magna-shin', parent: 'thigh', x: 0, y: 100, ox: 30 / 64, oy: 10 / 130, z: 7 }
  ]
};
