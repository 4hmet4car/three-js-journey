import { CineonToneMapping } from 'three/webgpu';

export const cameraParameters = {
  enablePan: true,
  enableZoom: true,
  enableRotate: true,
  enableDamping: true,
};

export const rendererParameters = {
  clearColor: 0x111111,
  toneMapping: CineonToneMapping,
  exposure: 1.5,
};

export const skyParameters = {
  turbidity: 5.5,
  rayleigh: 1.25,
  mieCoefficient: 0.02,
  mieDirectionalG: 0.35,
  elevation: 0.4,
  azimuth: 100,
  cloudCoverage: 0.4,
  cloudDensity: 0.4,
  cloudElevation: 0.5,
};

export const directionalLightParameters = {
  color: 0xffffff,
  intensity: 3,
};

export const ambientLightParameters = {
  color: 0x859dff,
  intensity: 0.75,
};

export const floorParameters = {
  material: {
    color: 0xffffff,
  },
};

export const postProcessingParameters = {
  bloom: {
    threshold: 0.25,
    strength: 1,
  },
  shatter: {
    subdivision: 3,
    seed: 18,
    progress: 0.5,
    thickness: 0.02,
    _color: 0xff824d,
    colorStrength: 3,
    offsetStrength: 0.05,
  },
};
