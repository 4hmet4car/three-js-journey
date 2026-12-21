import {
  ACESFilmicToneMapping,
  AgXToneMapping,
  CineonToneMapping,
  LinearToneMapping,
  NeutralToneMapping,
  NoToneMapping,
  ReinhardToneMapping,
  WebGPURenderer,
} from 'three/webgpu';
import Experience from './Experience.js';
import { RENDERER } from './constants.js';
import { rendererParameters } from './parameters.js';

export default class Renderer {
  constructor() {
    this.experience = new Experience();
    this.canvas = this.experience.canvas;
    this.sizes = this.experience.sizes;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;

    this.setInstance();
  }

  setInstance() {
    this.instance = new WebGPURenderer({
      canvas: this.canvas,
      antialias: RENDERER.ANTIALIAS,
      forceWebGL: RENDERER.FORCE_WEBGL,
      powerPreference: RENDERER.POWER_PREFERENCE,
    });
    this.instance.setClearColor(
      rendererParameters.clearColor,
    );
    this.instance.shadowMap.enabled =
      RENDERER.SHADOWMAP.ENABLED;
    this.instance.shadowMap.type =
      RENDERER.SHADOWMAP.TYPE;
    this.instance.shadowMap.autoUpdate =
      RENDERER.SHADOWMAP.AUTO_UPDATE;
    this.instance.shadowMap.needsUpdate =
      RENDERER.SHADOWMAP.NEEDS_UPDATE;
    this.instance.toneMapping =
      rendererParameters.toneMapping;
    this.instance.toneMappingExposure =
      rendererParameters.exposure;
    this.instance.outputColorSpace =
      RENDERER.OUTPUT_COLOR_SPACE;
    this.instance.setSize(
      this.sizes.width,
      this.sizes.height,
    );
    this.instance.setPixelRatio(
      this.sizes.pixelRatio,
    );
  }

  async register() {
    await this.instance.init();
    this.instance.setAnimationLoop(
      this.experience.update,
    );
  }

  resize() {
    this.instance.setSize(
      this.sizes.width,
      this.sizes.height,
    );
    this.instance.setPixelRatio(
      this.sizes.pixelRatio,
    );
  }

  update() {
    this.instance.render(
      this.scene,
      this.camera.instance,
    );
  }

  async debug(inspector) {
    this.gui =
      inspector.createParameters('Renderer');

    this.gui
      .addColor(rendererParameters, 'clearColor')
      .onChange((value) => {
        this.instance.setClearColor(value);
      });

    this.gui
      .add(rendererParameters, 'toneMapping', {
        None: NoToneMapping,
        Linear: LinearToneMapping,
        Reinhard: ReinhardToneMapping,
        Cineon: CineonToneMapping,
        ACESFilmic: ACESFilmicToneMapping,
        AgX: AgXToneMapping,
        Neutral: NeutralToneMapping,
      })
      .onChange((event) => {
        this.instance.toneMapping = event;
      });

    this.gui
      .add(
        rendererParameters,
        'exposure',
        1,
        10,
        0.01,
      )
      .onChange((event) => {
        this.instance.toneMappingExposure = event;
      });
  }

  stop() {
    this.instance.setAnimationLoop(null);
  }

  async destroy() {
    await this.instance.dispose();
  }
}
