import {
  DoubleSide,
  NoToneMapping,
  PCFShadowMap,
  SRGBColorSpace,
} from 'three/webgpu';

export const CAMERA = {
  FOV: 25,
  POSITION_X: 8,
  POSITION_Y: 10,
  POSITION_Z: 12,
  NEAR: 0.1,
  FAR: 100,
  ZOOM: 1,
};

export const ORBIT_CONTROLS = {
  TARGET_X: 0,
  TARGET_Y: 3,
  TARGET_Z: 0,
};

export const RENDERER = {
  POWER_PREFERENCE: 'high-performance',
  ANTIALIAS: true,
  FORCE_WEBGL: false,
  OUTPUT_COLOR_SPACE: SRGBColorSpace,
  SHADOWMAP: {
    ENABLED: false,
    TYPE: PCFShadowMap,
    AUTO_UPDATE: true,
    NEEDS_UPDATE: true,
  },
  TONEMAPPING: {
    EXPOSURE: 1,
    TYPE: NoToneMapping,
  },
};

export const MODEL = {
  MATERIAL: {
    ANISOTROPY: 8,
  },
};

export const SMOKE = {
  GEOMETRY: {
    WIDTH: 1,
    HEIGHT: 1,
    WIDTH_SEGMENTS: 16,
    HEIGHT_SEGMENTS: 64,
    TRANSLATE_X: 0,
    TRANSLATE_Y: 0.5,
    TRANSLATE_Z: 0,
    SCALE_X: 1.5,
    SCALE_Y: 6,
    SCALE_Z: 1.5,
  },
  MATERIAL: {
    SIDE: DoubleSide,
    TRANSPARENT: true,
    DEPTH_WRITE: false,
    WIREFRAME: false,
    COLOR: 0x7e583a,
  },
  MESH: {
    POSITION_Y: 1.83,
  },
};
