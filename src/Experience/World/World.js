import Model from './Model.js';
import Smoke from './Smoke.js';

export default class World {
  init() {
    this.model = new Model();
    this.smoke = new Smoke();
  }

  resize() {}

  update() {}

  async debug(inspector) {
    await this.model.debug(inspector);
    await this.smoke.debug(inspector);
  }

  destroy() {
    this.model?.destroy();
    this.model = null; // Set to null for garbage collector

    this.smoke?.destroy();
    this.smoke = null; // Set to null for garbage collector
  }
}
