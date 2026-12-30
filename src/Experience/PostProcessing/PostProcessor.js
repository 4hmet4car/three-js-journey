import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { fxaa } from 'three/examples/jsm/tsl/display/FXAANode.js';
import { mrt, normalWorld, output, pass, renderOutput } from 'three/tsl';
import { RenderPipeline } from 'three/webgpu';
import Experience from '../Experience.js';
import { postProcessingParameters } from '../parameters.js';

export default class PostProcessor {
  constructor() {
    this.experience = new Experience();
    this.renderer = this.experience.renderer;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;

    this.setRenderPipeline();
    this.setScenePass();
    // this.setMultipleRenderTargets();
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

  setOutputColorTransformPass() {
    this.renderPipeline.outputNode = renderOutput(this.renderPipeline.outputNode);
  }

  setFXAAPass() {
    this.fxaaPass = fxaa(this.renderPipeline.outputNode);
    this.renderPipeline.outputNode = this.fxaaPass;
  }

  async debug(inspector) {
    this.gui = inspector.createParameters('Post-processing');

    this.bloomGui = this.gui.addFolder('Bloom').close();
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
  }

  update() {
    this.renderPipeline.render();
  }
}
