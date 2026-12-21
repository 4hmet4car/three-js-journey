import { ANVIL } from '../constants.js';
import Experience from '../Experience.js';

export default class Anvil {
  constructor() {
    this.experience = new Experience();
    this.resources = this.experience.resources;
    this.scene = this.experience.scene;

    this.getModel();
    this.setMaterial();
    this.addModel();
  }

  getModel() {
    this.model = this.resources.items.anvil;
  }

  setMaterial() {
    this.model.scene.traverse((child) => {
      if (child.isMesh) {
        child.material.side = ANVIL.MATERIAL.SIDE;
        child.material.shadowSide =
          ANVIL.MATERIAL.SHADOW_SIDE;
        child.castShadow = ANVIL.MESH.CAST_SHADOW;
        child.receiveShadow =
          ANVIL.MESH.RECEIVE_SHADOW;
      }
    });
  }

  addModel() {
    this.model.scene.position.y =
      ANVIL.MESH.POSITION_Y;
    this.scene.add(this.model.scene);
  }

  async setTransformControls() {
    const camera = this.experience.camera;
    const canvas = this.experience.canvas;

    const { TransformControls } =
      await import('three/examples/jsm/controls/TransformControls.js');

    this.transformControls =
      new TransformControls(
        camera.instance,
        canvas,
      );
    this.transformControls.attach(
      this.model.scene,
    );

    const helper =
      this.transformControls.getHelper();
    this.scene.add(helper);

    const disableOrbitControls = (event) => {
      camera.controls.enabled = !event.value;
    };
    this.transformControls.addEventListener(
      'dragging-changed',
      disableOrbitControls,
    );

    const switchTransformMode = (event) => {
      if (event.key === 'g')
        this.transformControls.setMode(
          'translate',
        );
      else if (event.key === 'r')
        this.transformControls.setMode('rotate');
      else if (event.key === 's')
        this.transformControls.setMode('scale');
    };
    window.addEventListener(
      'keydown',
      switchTransformMode,
    );

    this.destroyTransformControls = () => {
      this.transformControls.removeEventListener(
        'dragging-changed',
        disableOrbitControls,
      );
      window.removeEventListener(
        'keydown',
        switchTransformMode,
      );
      this.transformControls.detach();
      this.scene.remove(helper);
      helper.dispose();
      this.transformControls.dispose();
    };
  }

  async debug(inspector) {
    await this.setTransformControls();

    this.gui = inspector
      .createParameters('Anvil')
      .close();

    this.gui
      .add(this.transformControls, 'enabled')
      .name('transformControls')
      .onChange((event) => {
        this.transformControls.getHelper().visible =
          event;
      });
  }

  destroy() {
    this.destroyTransformControls?.();
    this.scene.remove(this.model);
    this.geometry.dispose();
    this.material.dispose();
  }
}
