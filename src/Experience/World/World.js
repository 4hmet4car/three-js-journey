import Anvil from './Anvil.js';
import Environment from './Environment.js';
import Floor from './Floor.js';
import Shield from './Shield.js';

export default class World {
  init() {
    this.environment = new Environment();
    this.shield = new Shield();
    this.anvil = new Anvil();
    this.floor = new Floor();
  }

  resize() {}

  update() {}

  async debug(inspector) {
    await this.environment.debug(inspector);
    await this.shield.debug(inspector);
    await this.anvil.debug(inspector);
    await this.floor.debug(inspector);
  }

  destroy() {
    this.environment?.destroy();
    this.environment = null; // Set to null for garbage collector

    this.shield?.destroy();
    this.shield = null; // Set to null for garbage collector

    this.anvil?.destroy();
    this.anvil = null; // Set to null for garbage collector

    this.floor?.destroy();
    this.floor = null; // Set to null for garbage collector
  }
}
