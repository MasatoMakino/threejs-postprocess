import { Color, Node, UniformNode } from "three/webgpu";
import {
  Fn,
  length,
  mix,
  smoothstep,
  uniform,
  uv,
  vec3,
  vec4,
} from "three/tsl";

export interface PeripheralLightOptions {
  rate?: number;
  radiusInner?: number;
  radiusOuter?: number;
  color?: Color;
}

/**
 * Blends the periphery of the screen with a color.
 *
 * A radius of 1 reaches the middle of the screen edges, and a radius of √2 reaches the corners.
 * A `rate` of 100 replaces the input with the color at `radiusOuter`.
 */
export class PeripheralLightNode extends Node<"vec4"> {
  static get type() {
    return "PeripheralLightNode";
  }

  readonly inputNode: Node<"vec4">;
  readonly rate: UniformNode<"float", number>;
  readonly radiusInner: UniformNode<"float", number>;
  readonly radiusOuter: UniformNode<"float", number>;
  readonly color: UniformNode<"color", Color>;

  constructor(
    inputNode: Node<"vec4">,
    {
      rate = 5,
      radiusInner = 0.75,
      radiusOuter = Math.SQRT2,
      color = new Color(0x000000),
    }: PeripheralLightOptions = {},
  ) {
    super("vec4");
    this.inputNode = inputNode;
    this.rate = uniform(rate);
    this.radiusInner = uniform(radiusInner);
    this.radiusOuter = uniform(radiusOuter);
    this.color = uniform(color);
  }

  setup() {
    return Fn(() => {
      const original = this.inputNode.toVar();
      const distance = length(uv().sub(0.5)).mul(2);
      const blend = smoothstep(this.radiusInner, this.radiusOuter, distance)
        .mul(this.rate)
        .mul(0.01);
      return vec4(mix(original.rgb, this.color.rgb, blend), original.a);
    })();
  }
}

export const peripheralLight = (
  inputNode: Node<"vec4">,
  options?: PeripheralLightOptions,
): PeripheralLightNode => new PeripheralLightNode(inputNode, options);
