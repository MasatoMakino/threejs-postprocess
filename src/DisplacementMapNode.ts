import {
  Node,
  NodeFrame,
  NodeUpdateType,
  Texture,
  TextureNode,
  UniformNode,
  Vector2,
} from "three/webgpu";
import { convertToTexture, Fn, texture, uniform, uv, vec2 } from "three/tsl";

export interface DisplacementMapOptions {
  strengthX?: number;
  strengthY?: number;
}

const rendererSize = /*@__PURE__*/ new Vector2();

/**
 * Distorts the input by the red (X) and green (Y) channels of a texture.
 *
 * The map covers the screen and keeps its aspect ratio.
 * The effect follows the screen UV of TSL, whose origin is the top left.
 * A positive strength samples the input from the right (X) and from below (Y).
 * The V origin of the map is at the top of the screen, so an image appears upright with `flipY = false`.
 * To replace the map, set `map.value`.
 */
export class DisplacementMapNode extends Node<"vec4"> {
  static get type() {
    return "DisplacementMapNode";
  }

  readonly textureNode: TextureNode;
  readonly map: TextureNode;
  readonly strengthX: UniformNode<"float", number>;
  readonly strengthY: UniformNode<"float", number>;
  private readonly aspect: UniformNode<"vec2", Vector2>;

  constructor(
    textureNode: TextureNode,
    map: Texture,
    { strengthX = 0, strengthY = 0 }: DisplacementMapOptions = {},
  ) {
    super("vec4");
    this.textureNode = textureNode;
    this.map = texture(map);
    this.strengthX = uniform(strengthX);
    this.strengthY = uniform(strengthY);
    this.aspect = uniform(new Vector2(1, 1));
    this.updateType = NodeUpdateType.RENDER;
  }

  update({ renderer }: NodeFrame): undefined {
    const image = this.map.value.image as
      { width: number; height: number } | null | undefined;
    // TextureLoader sets the image when the load completes.
    if (renderer == null || image == null) return;

    renderer.getDrawingBufferSize(rendererSize);
    const ratio =
      rendererSize.width / rendererSize.height / (image.width / image.height);
    this.aspect.value.set(Math.min(ratio, 1), Math.min(1 / ratio, 1));
  }

  setup() {
    return Fn(() => {
      const mapUV = uv().sub(0.5).mul(this.aspect).add(0.5);
      const displacement = this.map.sample(mapUV).rg;
      const strength = vec2(this.strengthX, this.strengthY);
      return this.textureNode.sample(uv().add(displacement.mul(strength)));
    })();
  }
}

export const displacementMap = (
  inputNode: Node<"vec4">,
  map: Texture,
  options?: DisplacementMapOptions,
): DisplacementMapNode =>
  new DisplacementMapNode(convertToTexture(inputNode), map, options);
