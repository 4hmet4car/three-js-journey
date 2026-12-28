import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { chromaticAberration } from 'three/examples/jsm/tsl/display/ChromaticAberrationNode.js';
import { fxaa } from 'three/examples/jsm/tsl/display/FXAANode.js';
import { pixelationPass } from 'three/examples/jsm/tsl/display/PixelationPassNode.js';
import { sobel } from 'three/examples/jsm/tsl/display/SobelOperatorNode.js';
import {
  color,
  convertToTexture,
  mrt,
  normalWorld,
  output,
  pass,
  renderOutput,
  texture,
  time,
  uniform,
  uv,
  vec2,
} from 'three/tsl';
import { RenderPipeline } from 'three/webgpu';
import Experience from '../Experience.js';
import { postProcessingParameters } from '../parameters.js';
import { shatter } from './ShatterNode.js';

export default class PostProcessor {
  constructor() {
    this.experience = new Experience();
    this.renderer = this.experience.renderer;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;

    this.setRenderPipeline();
    this.setScenePass();
    // this.setMultipleRenderTargets();
    // this.setPixelationPass();
    // this.setChromaticAberrationPass();
    // this.setSobelPass();
    // this.setDrunkPass();
    this.setShatterPass();
    this.setBloomPass();
    this.setOutputColorTransformPass();
    this.setFXAAPass();
  }

  setRenderPipeline() {
    this.renderPipeline = new RenderPipeline(this.renderer.instance);
    this.renderPipeline.outputColorTransform = false;
  }

  setScenePass() {
    this.scenePass = pass(this.scene, this.camera.instance);
    this.renderPipeline.outputNode = this.scenePass;
  }

  setMultipleRenderTargets() {
    this.scenePass.setMRT(
      mrt({
        output: output,
        foo: normalWorld,
      }),
    );

    this.renderPipeline.outputNode = this.scenePass.getTextureNode('output');
  }

  setBloomPass() {
    this.bloomPass = bloom(
      this.renderPipeline.outputNode,
      postProcessingParameters.bloom.strength,
      0,
      postProcessingParameters.bloom.threshold,
    );
    this.renderPipeline.outputNode = this.renderPipeline.outputNode.add(this.bloomPass);
  }

  setChromaticAberrationPass() {
    this.chromaticAberrationPass = chromaticAberration(
      this.renderPipeline.outputNode,
      2,
      vec2(0.5),
      1,
    );
    this.renderPipeline.outputNode = this.chromaticAberrationPass;
  }

  setPixelationPass() {
    this.pixelationPass = pixelationPass(this.scene, this.camera.instance);
    this.renderPipeline.outputNode = this.pixelationPass;
  }

  setSobelPass() {
    this.sobelPass = sobel(this.scenePass.getTextureNode('foo')).remapClamp(0.2, 1, 0, 1);
    this.renderPipeline.outputNode = this.renderPipeline.outputNode.add(this.sobelPass);
  }

  setDrunkPass() {
    const drunkTexture = convertToTexture(this.renderPipeline.outputNode);
    // prettier-ignore
    const waveUV = vec2(
      uv().x,
      uv().y.add(uv().x.add(time.mul(0.1)).mul(7).sin().mul(0.1))
    );
    this.renderPipeline.outputNode = texture(drunkTexture, waveUV).mul(color('aquamarine'));
  }

  setShatterPass() {
    const subdivision = uniform(postProcessingParameters.shatter.subdivision);
    const seed = uniform(postProcessingParameters.shatter.seed, 'int');
    const progress = uniform(postProcessingParameters.shatter.progress);
    const thickness = uniform(postProcessingParameters.shatter.thickness);
    const _color = uniform(color(postProcessingParameters.shatter._color));
    const colorStrength = uniform(postProcessingParameters.shatter.colorStrength);
    const offsetStrength = uniform(postProcessingParameters.shatter.offsetStrength);
    this.shatterPass = shatter(
      this.renderPipeline.outputNode,
      subdivision,
      seed,
      progress,
      thickness,
      _color,
      colorStrength,
      offsetStrength,
    );
    this.renderPipeline.outputNode = this.shatterPass;
  }

  setOutputColorTransformPass() {
    this.renderPipeline.outputNode = renderOutput(this.renderPipeline.outputNode);
  }

  setFXAAPass() {
    this.fxaaPass = fxaa(this.renderPipeline.outputNode);
    this.renderPipeline.outputNode = this.fxaaPass;
  }

  async debug(inspector) {
    this.gui = inspector.createParameters('Post-processing');

    this.bloomGui = this.gui.addFolder('bloom').close();
    // prettier-ignore
    this.bloomGui
      .add(postProcessingParameters.bloom, 'threshold', 0, 2, 0.01)
      .onChange((value) => {
      this.bloomPass.threshold.value = value;
    });
    // prettier-ignore
    this.bloomGui
      .add(postProcessingParameters.bloom, 'strength', 0, 2, 0.01)
      .onChange((value) => {
      this.bloomPass.strength.value = value;
    });

    this.shatterGui = this.gui.addFolder('shatter');
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'subdivision', 1, 10, 1)
      .onChange((value) => {
        this.shatterPass.subdivision.value = value;
      });
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'seed', 1, 100, 1)
      .onChange((value) => {
      this.shatterPass.seed.value = value;
    });
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'progress', 0, 1, 0.001)
      .onChange((value) => {
      this.shatterPass.progress.value = value;
    });
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'thickness', 0, 0.05, 0.0001)
      .onChange((value) => {
      this.shatterPass.thickness.value = value;
    });
    // prettier-ignore
    this.shatterGui
      .addColor(postProcessingParameters.shatter, '_color')
      .onChange((value) => {
      this.shatterPass._color.value.set(value);
    });
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'colorStrength', 1, 10, 0.01)
      .onChange((value) => {
      this.shatterPass.colorStrength.value = value;
    });
    // prettier-ignore
    this.shatterGui
      .add(postProcessingParameters.shatter, 'offsetStrength', 0, 0.2, 0.0001)
      .onChange((value) => {
      this.shatterPass.offsetStrength.value = value;
    });
  }

  update() {
    this.renderPipeline.render();
  }
}
