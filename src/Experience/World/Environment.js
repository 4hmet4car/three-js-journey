import {
  AmbientLight,
  DirectionalLight,
  MathUtils,
  Vector3,
} from 'three/webgpu';
import Experience from '../Experience.js';
import { ENVIRONMENT } from '../constants.js';
import { SkyMesh } from 'three/examples/jsm/objects/SkyMesh.js';
import {
  ambientLightParameters,
  directionalLightParameters,
  skyParameters,
} from '../parameters.js';

export default class Environment {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;

    this.setSky();
    this.setAmbientLight();
    this.setDirectionalLight();
  }

  setSky() {
    this.sky = new SkyMesh();
    this.sky.scale.setScalar(
      ENVIRONMENT.SKY.SCALE,
    );
    this.scene.add(this.sky);

    this.sun = new Vector3();

    this.skyChanged();
  }

  skyChanged = () => {
    this.sky.turbidity.value =
      skyParameters.turbidity;
    this.sky.rayleigh.value =
      skyParameters.rayleigh;
    this.sky.mieCoefficient.value =
      skyParameters.mieCoefficient;
    this.sky.mieDirectionalG.value =
      skyParameters.mieDirectionalG;
    this.sky.cloudCoverage.value =
      skyParameters.cloudCoverage;
    this.sky.cloudDensity.value =
      skyParameters.cloudDensity;
    this.sky.cloudElevation.value =
      skyParameters.cloudElevation;

    const phi = MathUtils.degToRad(
      90 - skyParameters.elevation,
    );
    const theta = MathUtils.degToRad(
      skyParameters.azimuth,
    );

    this.sun.setFromSphericalCoords(
      1,
      phi,
      theta,
    );

    this.sky.sunPosition.value.copy(this.sun);
  };

  setAmbientLight() {
    this.ambientLight = new AmbientLight(
      ambientLightParameters.color,
      ambientLightParameters.intensity,
    );
    this.scene.add(this.ambientLight);
  }

  setDirectionalLight() {
    this.directionalLight = new DirectionalLight(
      directionalLightParameters.color,
      directionalLightParameters.intensity,
    );
    this.directionalLight.position
      .set(
        ENVIRONMENT.DIRECTIONAL_LIGHT.POSITION_X,
        ENVIRONMENT.DIRECTIONAL_LIGHT.POSITION_Y,
        ENVIRONMENT.DIRECTIONAL_LIGHT.POSITION_Z,
      )
      .normalize()
      .multiplyScalar(
        ENVIRONMENT.DIRECTIONAL_LIGHT
          .POSITION_MULTIPLIER,
      );
    this.directionalLight.castShadow =
      ENVIRONMENT.DIRECTIONAL_LIGHT.CAST_SHADOW;
    this.directionalLight.shadow.camera.top =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_TOP;
    this.directionalLight.shadow.camera.right =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_RIGHT;
    this.directionalLight.shadow.camera.bottom =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_BOTTOM;
    this.directionalLight.shadow.camera.left =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_LEFT;
    this.directionalLight.shadow.camera.near =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_NEAR;
    this.directionalLight.shadow.camera.far =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_CAMERA_FAR;
    this.directionalLight.shadow.radius =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_RADIUS;
    this.directionalLight.shadow.normalBias =
      ENVIRONMENT.DIRECTIONAL_LIGHT.SHADOW_NORMAL_BIAS;
    this.scene.add(this.directionalLight);
  }

  async debug(inspector) {
    this.skyGui = inspector
      .createParameters('Sky')
      .close();

    this.skyGui
      .add(
        skyParameters,
        'turbidity',
        0.0,
        20.0,
        0.1,
      )
      .onChange(this.skyChanged);
    this.skyGui
      .add(
        skyParameters,
        'rayleigh',
        0.0,
        4,
        0.001,
      )
      .onChange(this.skyChanged);
    this.skyGui
      .add(
        skyParameters,
        'mieCoefficient',
        0.0,
        0.1,
        0.001,
      )
      .onChange(this.skyChanged);
    this.skyGui
      .add(
        skyParameters,
        'mieDirectionalG',
        0.0,
        1,
        0.001,
      )
      .onChange(this.skyChanged);
    this.skyGui
      .add(
        skyParameters,
        'elevation',
        -10,
        90,
        0.1,
      )
      .onChange(this.skyChanged);
    this.skyGui
      .add(
        skyParameters,
        'azimuth',
        -180,
        180,
        0.1,
      )
      .onChange(this.skyChanged);

    this.lightsGui = inspector
      .createParameters('Lights')
      .close();

    this.lightsGui
      .addColor(
        directionalLightParameters,
        'color',
      )
      .name('directionalColor')
      .onChange((event) => {
        this.directionalLight.color.set(event);
      });
    this.lightsGui
      .add(
        directionalLightParameters,
        'intensity',
        0,
        5,
        0.01,
      )
      .name('directionalIntensity')
      .onChange((event) => {
        this.directionalLight.intensity = event;
      });

    this.lightsGui
      .addColor(ambientLightParameters, 'color')
      .name('ambientColor')
      .onChange((event) => {
        this.ambientLight.color.set(event);
      });
    this.lightsGui
      .add(
        ambientLightParameters,
        'intensity',
        0,
        5,
        0.01,
      )
      .name('ambientIntensity')
      .onChange((event) => {
        this.ambientLight.intensity = event;
      });
  }

  destroy() {
    this.scene.remove(this.ambientLight);
    this.ambientLight.dispose();

    this.scene.remove(this.directionalLight);
    this.scene.remove(
      this.directionalLight.target,
    ); // Potential light target
    this.directionalLight.shadow.dispose();
    this.directionalLight.dispose();
  }
}
