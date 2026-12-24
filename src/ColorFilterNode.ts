import { Node, UniformNode } from "three/webgpu";
import {
  abs,
  clamp,
  Fn,
  min,
  mix,
  mod,
  step,
  uniform,
  vec3,
  vec4,
} from "three/tsl";

export interface ColorFilterOptions {
  h?: number;
  multiS?: number;
  multiB?: number;
  addS?: number;
  addB?: number;
}

//  Function Patricio Gonzalez Vivo
//  https://thebookofshaders.com/06/
const rgb2hsb = Fn(([c]: [Node<"vec3">]) => {
  const p = mix(
    vec4(c.b, c.g, -1, 2 / 3),
    vec4(c.g, c.b, 0, -1 / 3),
    step(c.b, c.g),
  ).toVar();
  const q = mix(
    vec4(p.x, p.y, p.w, c.r),
    vec4(c.r, p.y, p.z, p.x),
    step(p.x, c.r),
  ).toVar();
  const d = q.x.sub(min(q.w, q.y)).toVar();
  const e = 1.0e-10;
  return vec3(
    abs(q.z.add(q.w.sub(q.y).div(d.mul(6).add(e)))),
    d.div(q.x.add(e)),
    q.x,
  );
});

//  Function from Iñigo Quiles
//  https://www.shadertoy.com/view/MsS3Wc
const hsb2rgb = Fn(([c]: [Node<"vec3">]) => {
  const rgb = clamp(
    abs(mod(c.x.mul(6).add(vec3(0, 4, 2)), 6).sub(3)).sub(1),
    0,
    1,
  ).toVar();
  const smooth = rgb.mul(rgb).mul(vec3(3).sub(rgb.mul(2)));
  return mix(vec3(1), smooth, c.y).mul(c.z);
});

/**
 * Offsets and scales the input in the HSB color space.
 *
 * `h` is a hue offset in turns. `multiS` and `multiB` apply before `addS` and `addB`.
 */
export class ColorFilterNode extends Node<"vec4"> {
  static get type() {
    return "ColorFilterNode";
  }

  readonly inputNode: Node<"vec4">;
  readonly h: UniformNode<"float", number>;
  readonly multiS: UniformNode<"float", number>;
  readonly multiB: UniformNode<"float", number>;
  readonly addS: UniformNode<"float", number>;
  readonly addB: UniformNode<"float", number>;

  constructor(
    inputNode: Node<"vec4">,
    {
      h = 0,
      multiS = 1,
      multiB = 1,
      addS = 0,
      addB = 0,
    }: ColorFilterOptions = {},
  ) {
    super("vec4");
    this.inputNode = inputNode;
    this.h = uniform(h);
    this.multiS = uniform(multiS);
    this.multiB = uniform(multiB);
    this.addS = uniform(addS);
    this.addB = uniform(addB);
  }

  setup() {
    return Fn(() => {
      const original = this.inputNode.toVar();
      const hsb = rgb2hsb(original.rgb).toVar();
      return vec4(
        hsb2rgb(
          vec3(
            hsb.x.add(this.h),
            hsb.y.mul(this.multiS).add(this.addS),
            hsb.z.mul(this.multiB).add(this.addB),
          ),
        ),
        original.a,
      );
    })();
  }
}

export const colorFilter = (
  inputNode: Node<"vec4">,
  options?: ColorFilterOptions,
): ColorFilterNode => new ColorFilterNode(inputNode, options);
