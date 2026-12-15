import Dummy from './Model.js';
import Smoke from './Smoke.js';

export default class World {
  init() {
    this.dummy = new Dummy();
    this.smoke = new Smoke();
  }

  resize() {}

  update() {}

  async debug(inspector) {
    await this.dummy.debug(inspector);
  }

  destroy() {
    this.dummy?.destroy();
    this.dummy = null; // Set to null for garbage collector

    this.smoke?.destroy();
    this.smoke = null; // Set to null for garbage collector
  }
}
