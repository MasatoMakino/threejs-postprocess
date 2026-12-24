import { Node, TextureNode, UniformNode } from "three/webgpu";
import {
  convertToTexture,
  Fn,
  length,
  smoothstep,
  uniform,
  uv,
  vec2,
  vec4,
} from "three/tsl";

export interface HorizontalChromaticAberrationOptions {
  rate?: number;
  radiusInner?: number;
  radiusOuter?: number;
}

/**
 * Shifts the red and blue channels horizontally in opposite directions, toward the periphery of the screen.
 *
 * `rate` is the shift at `radiusOuter`, as a percentage of the screen width.
 * The output is opaque.
 */
export class HorizontalChromaticAberrationNode extends Node<"vec4"> {
  static get type() {
    return "HorizontalChromaticAberrationNode";
  }

  readonly textureNode: TextureNode;
  readonly rate: UniformNode<"float", number>;
  readonly radiusInner: UniformNode<"float", number>;
  readonly radiusOuter: UniformNode<"float", number>;

  constructor(
    textureNode: TextureNode,
    {
      rate = 1,
      radiusInner = 0.25,
      radiusOuter = Math.SQRT2,
    }: HorizontalChromaticAberrationOptions = {},
  ) {
    super("vec4");
    this.textureNode = textureNode;
    this.rate = uniform(rate);
    this.radiusInner = uniform(radiusInner);
    this.radiusOuter = uniform(radiusOuter);
  }

  setup() {
    return Fn(() => {
      const distance = length(uv().sub(0.5)).mul(2);
      const shift = smoothstep(this.radiusInner, this.radiusOuter, distance)
        .mul(this.rate)
        .mul(0.01);
      const offset = vec2(shift, 0).toVar();
      return vec4(
        this.textureNode.sample(uv().add(offset)).r,
        this.textureNode.sample(uv()).g,
        this.textureNode.sample(uv().sub(offset)).b,
        1,
      );
    })();
  }
}

export const horizontalChromaticAberration = (
  inputNode: Node<"vec4">,
  options?: HorizontalChromaticAberrationOptions,
): HorizontalChromaticAberrationNode =>
  new HorizontalChromaticAberrationNode(convertToTexture(inputNode), options);
