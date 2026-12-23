import { RenderPipeline } from 'three/webgpu';
import Experience from './Experience.js';
import { mrt, normalWorld, output, pass, renderOutput, vec2 } from 'three/tsl';
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { postProcessingParameters } from './parameters.js';
import { chromaticAberration } from 'three/examples/jsm/tsl/display/ChromaticAberrationNode.js';
import { pixelationPass } from 'three/examples/jsm/tsl/display/PixelationPassNode.js';
import { sobel } from 'three/examples/jsm/tsl/display/SobelOperatorNode.js';
import { fxaa } from 'three/examples/jsm/tsl/display/FXAANode.js';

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
    // this.setBloomPass();
    // this.setChromaticAberrationPass();
    // this.setSobelPass();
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

  setOutputColorTransformPass() {
    this.renderPipeline.outputNode = renderOutput(this.renderPipeline.outputNode);
  }

  setFXAAPass() {
    this.fxaaPass = fxaa(this.renderPipeline.outputNode);
    this.renderPipeline.outputNode = this.fxaaPass;
  }

  async debug(inspector) {
    this.gui = inspector.createParameters('Post-processing');

    this.bloomGui = this.gui.addFolder('bloom');
    this.bloomGui
      .add(postProcessingParameters.bloom, 'threshold', 0, 2, 0.01)
      .onChange((value) => (this.bloomPass.threshold.value = value));
    this.bloomGui
      .add(postProcessingParameters.bloom, 'strength', 0, 2, 0.01)
      .onChange((value) => (this.bloomPass.strength.value = value));
  }

  update() {
    this.renderPipeline.render();
  }
}
