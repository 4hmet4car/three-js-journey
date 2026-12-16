import {
  DoubleSide,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
} from 'three/webgpu';
import Experience from '../Experience.js';
import { SMOKE } from '../constants.js';

export default class Smoke {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;

    this.setGeometry();
    this.setMaterial();
    this.setMesh();
  }

  setGeometry() {
    this.geometry = new PlaneGeometry(
      SMOKE.GEOMETRY.WIDTH,
      SMOKE.GEOMETRY.HEIGHT,
      SMOKE.GEOMETRY.WIDTH_SEGMENTS,
      SMOKE.GEOMETRY.HEIGHT_SEGMENTS,
    );
    this.geometry.translate(
      SMOKE.GEOMETRY.TRANSLATE_X,
      SMOKE.GEOMETRY.TRANSLATE_Y,
      SMOKE.GEOMETRY.TRANSLATE_Z,
    );
    this.geometry.scale(
      SMOKE.GEOMETRY.SCALE_X,
      SMOKE.GEOMETRY.SCALE_Y,
      SMOKE.GEOMETRY.SCALE_Z,
    );
  }

  setMaterial() {
    this.material = new MeshBasicNodeMaterial({
      side: SMOKE.MATERIAL.SIDE,
      transparent: SMOKE.MATERIAL.TRANSPARENT,
      depthWrite: SMOKE.MATERIAL.DEPTH_WRITE,
    });
  }

  setMesh() {
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.position.y = SMOKE.MESH.POSITION_Y;
    this.scene.add(this.mesh);
  }

  async debug(inspector) {
    this.gui = inspector.createParameters('Smoke');
  }

  update() {}
}
