import { NoToneMapping, PCFShadowMap, SRGBColorSpace } from 'three/webgpu';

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
