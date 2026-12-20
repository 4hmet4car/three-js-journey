import {
  DoubleSide,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
} from 'three/webgpu';
import Experience from '../Experience.js';
import { SMOKE } from '../constants.js';
import {
  float,
  Fn,
  min,
  mul,
  mx_noise_float,
  mx_noise_vec3,
  positionLocal,
  rotate,
  time,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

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
      wireframe: SMOKE.MATERIAL.WIREFRAME,
      color: SMOKE.MATERIAL.COLOR,
    });

    // Position
    const vertexDisplacer = Fn(() => {
      const newPosition = positionLocal;

      // Twist
      const angle = newPosition.y
        .mul(0.3)
        .sub(time.mul(0.2))
        .sin()
        .mul(3);
      const rotatedPosition = rotate(
        newPosition.xz,
        angle,
      );
      newPosition.xz.assign(rotatedPosition);

      // Wind
      const windCoordinates = newPosition
        .sub(vec3(0, time.mul(0.3), 0))
        .mul(0.4);
      const windStrength = uv().y.mul(5);
      const wind = mx_noise_vec3(
        windCoordinates,
      ).mul(windStrength);
      newPosition.addAssign(wind);

      return newPosition;
    });

    this.material.positionNode =
      vertexDisplacer();

    // Opacity
    const smoke = mx_noise_float(
      uv()
        .mul(vec2(3, 2))
        .sub(vec2(0, time.mul(0.1))),
    );
    const edgeFade = min(
      uv().y.mul(10), // Bottom
      uv().y.oneMinus(), // Top
      uv().x.mul(5), // Left
      uv().x.oneMinus().mul(5), // Left
    );
    this.material.opacityNode = mul(
      smoke,
      edgeFade,
    ).clamp(0, 1);
  }

  setMesh() {
    this.mesh = new Mesh(
      this.geometry,
      this.material,
    );
    this.mesh.position.y = SMOKE.MESH.POSITION_Y;
    this.scene.add(this.mesh);
  }

  async debug(inspector) {
    this.gui =
      inspector.createParameters('Smoke');

    const { vertexShader } =
      await this.experience.renderer.instance.debug.getShaderAsync(
        this.scene,
        this.experience.camera.instance,
        this.mesh,
      );

    console.log(vertexShader);
  }

  update() {}
}
