import { vec4 } from 'three/tsl';
import { Node } from 'three/webgpu';

export class ShatterNode extends Node {
  static get type() {
    return 'Shatter';
  }

  constructor(textureNode) {
    super('vec4'); //Expects the return type of this custom node
    this.textureNode = textureNode;
  }

  setup() {
    return this.textureNode;
  }
}

export const shatter = (textureNode) => {
  return new ShatterNode(textureNode);
};
