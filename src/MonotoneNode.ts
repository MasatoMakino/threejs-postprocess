import { Color, Node, UniformNode } from "three/webgpu";
import { dot, Fn, mix, uniform, vec3, vec4 } from "three/tsl";

export interface MonotoneOptions {
  color?: Color;
  strength?: number;
}

/**
 * Blends the input with a single color that is scaled by the luma of the input.
 */
export class MonotoneNode extends Node<"vec4"> {
  static get type() {
    return "MonotoneNode";
  }

  readonly inputNode: Node<"vec4">;
  readonly color: UniformNode<"color", Color>;
  readonly strength: UniformNode<"float", number>;

  constructor(
    inputNode: Node<"vec4">,
    { color = new Color(0xffffff), strength = 1 }: MonotoneOptions = {},
  ) {
    super("vec4");
    this.inputNode = inputNode;
    this.color = uniform(color);
    this.strength = uniform(strength);
  }

  setup() {
    return Fn(() => {
      const original = this.inputNode.toVar();
      const luma = dot(original.rgb, vec3(0.299, 0.587, 0.114));
      return vec4(
        mix(original.rgb, this.color.rgb.mul(luma), this.strength),
        original.a,
      );
    })();
  }
}

export const monotone = (
  inputNode: Node<"vec4">,
  options?: MonotoneOptions,
): MonotoneNode => new MonotoneNode(inputNode, options);
