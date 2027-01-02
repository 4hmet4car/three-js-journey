import {
  dot,
  Fn,
  mul,
  normalView,
  positionLocal,
  positionViewDirection,
  texture,
  time,
  TWO_PI,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import { Mesh, MeshBasicNodeMaterial, RepeatWrapping, SphereGeometry } from 'three/webgpu';
import { SHIELD } from '../constants.js';
import Experience from '../Experience.js';

export default class Shield {
  constructor(radius = 2) {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.resources = this.experience.resources;

    this.radius = uniform(radius);

    this.setGeometry();
    this.setMaterial();
    this.setMesh();
  }

  setGeometry() {
    this.geometry = new SphereGeometry(
      SHIELD.GEOMETRY.RADIUS,
      SHIELD.GEOMETRY.WIDTH_SEGMENTS,
      SHIELD.GEOMETRY.HEIGHT_SEGMENTS,
    );
  }

  setMaterial() {
    this.texture = this.resources.items.hexagonsTexture;
    this.texture.wrapS = RepeatWrapping;
    this.texture.wrapT = RepeatWrapping;

    this.material = new MeshBasicNodeMaterial({ transparent: true });

    const hexagons = Fn(([bar]) => {
      // Fresnel
      const fresnel = dot(normalView, positionViewDirection).abs().oneMinus();

      // Hexagons
      const hexagonsColor = texture(bar, uv().mul(vec2(6, 4)));
      const hexagonsStep = time.add(hexagonsColor.g.mul(TWO_PI)).sin().remap(-1, 1, 0, 1);
      const hexagonMask = hexagonsColor.r.step(hexagonsStep).oneMinus();
      const hexagonsPolarMask = uv().y.sub(0.5).abs().remapClamp(0.35, 0.2, 0, 1);
      const hexagonsFresnelMask = fresnel.pow2();
      const hexagonsFill = hexagonsColor.r;

      const hexagons = mul(
        hexagonMask,
        hexagonsColor.b,
        hexagonsPolarMask,
        hexagonsFresnelMask,
        hexagonsFill,
      );

      return vec3(hexagons);
    });
    this.material.colorNode = hexagons(this.texture);

    this.material.positionNode = positionLocal.mul(this.radius);
  }

  setMesh() {
    this.mesh = new Mesh(this.geometry, this.material);
    this.scene.add(this.mesh);
  }

  async setTransformControls() {
    const camera = this.experience.camera;
    const canvas = this.experience.canvas;

    const { TransformControls } = await import('three/examples/jsm/controls/TransformControls.js');

    this.transformControls = new TransformControls(camera.instance, canvas);
    this.transformControls.attach(this.mesh);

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

    this.transformControls.enabled = false;
    helper.visible = this.transformControls.enabled;
  }

  async debug(inspector) {
    await this.setTransformControls();

    this.gui = inspector.createParameters('Shield');

    this.gui
      .add(this.transformControls, 'enabled')
      .name('transformControls')
      .onChange((event) => {
        this.transformControls.getHelper().visible = event;
      });

    this.gui.add(this.radius, 'value', 0, 5, 0.01).name('radius');
  }
}
