import Experience from '../Experience.js';
import { MODEL } from '../constants.js';

export default class Dummy {
  constructor() {
    this.experience = new Experience();
    this.resources = this.experience.resources;
    this.scene = this.experience.scene;

    this.setModel();
    this.setMaterial();
  }

  setModel() {
    this.model = this.resources.items.bakedModel.scene;
    this.scene.add(this.model);
  }

  setMaterial() {
    this.material = this.model.children[0].material;
    this.material.map.anisotropy = MODEL.MATERIAL.ANISOTROPY;
  }

  async setTransformControls() {
    const camera = this.experience.camera;
    const canvas = this.experience.canvas;

    const { TransformControls } = await import('three/examples/jsm/controls/TransformControls.js');

    this.transformControls = new TransformControls(camera.instance, canvas);
    this.transformControls.attach(this.model);

    const helper = this.transformControls.getHelper();
    this.scene.add(helper);

    const disableOrbitControls = (event) => {
      camera.controls.enabled = !event.value;
    };
    this.transformControls.addEventListener('dragging-changed', disableOrbitControls);

    const switchTransformMode = (event) => {
      if (event.key === 'g') this.transformControls.setMode('translate');
      else if (event.key === 'r') this.transformControls.setMode('rotate');
      else if (event.key === 's') this.transformControls.setMode('scale');
    };
    window.addEventListener('keydown', switchTransformMode);

    this.destroyTransformControls = () => {
      this.transformControls.removeEventListener('dragging-changed', disableOrbitControls);
      window.removeEventListener('keydown', switchTransformMode);
      this.transformControls.detach();
      this.scene.remove(helper);
      helper.dispose();
      this.transformControls.dispose();
    };
  }

  async debug(inspector) {
    await this.setTransformControls();

    this.gui = inspector.createParameters('Model');

    this.gui
      .add(this.transformControls, 'enabled')
      .name('transformControls')
      .onChange((event) => {
        this.transformControls.getHelper().visible = event;
      });
  }

  destroy() {
    this.destroyTransformControls?.();
    this.scene.remove(this.model);
    this.material.dispose();
  }
}
