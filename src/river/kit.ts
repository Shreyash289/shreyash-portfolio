import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial,
  Points, ShaderMaterial, SphereGeometry, Vector2, Vector3, type IUniform, type Texture,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Values every material shares. The journey changes them as the boat moves. */
export const shared = {
  uTime: { value: 0 } as IUniform<number>,
  /** Pixels per metre at one metre away, for lights drawn as points. */
  uScale: { value: 800 } as IUniform<number>,
  /** 0 at night, 1 at sunrise. Lamps fade as the sky brightens. */
  uDawn: { value: 0 } as IUniform<number>,
  uFog: { value: new Color("#0c1a1c") } as IUniform<Color>,
  uFogDensity: { value: 0.0046 } as IUniform<number>,
  /** Phones have no lens glow, so their lamps are drawn a little stronger. */
  uBoost: { value: 1 } as IUniform<number>,
};

/** The river's centre line: where the boat goes. */
const BENDS: [number, number][] = [[60, 6], [0, 0], [-90, -5], [-190, -12], [-290, -6], [-400, 14], [-510, 22], [-620, 6], [-740, -4], [-900, 0], [-1400, 0]];
export function riverX(z: number): number {
  for (let i = 0; i < BENDS.length - 1; i++) {
    const [z0, x0] = BENDS[i], [z1, x1] = BENDS[i + 1];
    if (z <= z0 && z >= z1) {
      const p0 = BENDS[Math.max(0, i - 1)], p3 = BENDS[Math.min(BENDS.length - 1, i + 2)];
      const t = (z - z0) / (z1 - z0), h = z1 - z0;
      const m0 = ((x1 - p0[1]) / (z1 - p0[0])) * h, m1 = ((p3[1] - x0) / (p3[0] - z0)) * h;
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * x0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * x1 + (t3 - t2) * m1;
    }
  }
  return z > BENDS[0][0] ? BENDS[0][1] : 0;
}
/** Which way the river runs at z, as a turn around the vertical axis. */
export const riverTurn = (z: number) => Math.atan2(riverX(z + 2) - riverX(z - 2), 4);

/** Collects pieces that share a material, then joins them into one mesh. */
export class Pile {
  private parts: BufferGeometry[] = [];
  constructor(readonly material: MeshStandardMaterial) {}
  put(g: BufferGeometry, at: [number, number, number] = [0, 0, 0], turn = 0, scale: [number, number, number] = [1, 1, 1]) {
    const plain = g.index ? g.toNonIndexed() : g.clone();
    for (const name of Object.keys(plain.attributes)) if (!["position", "normal", "uv"].includes(name)) plain.deleteAttribute(name);
    plain.applyMatrix4(new Matrix4().makeScale(...scale));
    plain.applyMatrix4(new Matrix4().makeRotationY(turn).setPosition(...at));
    this.parts.push(plain);
    return this;
  }
  mesh(): Mesh {
    const m = new Mesh(mergeGeometries(this.parts), this.material);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return m;
  }
}

/** A box standing on the ground whose texture keeps its real size: `tile` metres per repeat. */
export function block(w: number, h: number, d: number, tile = 16, shift: [number, number] = [0, 0]) {
  const g = new BoxGeometry(w, h, d);
  const uv = g.attributes.uv as BufferAttribute;
  const size: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    uv.setXY(k, (uv.getX(k) * size[f][0]) / tile + shift[0], (uv.getY(k) * size[f][1]) / tile + shift[1]);
  }
  g.translate(0, h / 2, 0);
  return g;
}

export const tube = (r0: number, r1: number, h: number, sides = 12) => new CylinderGeometry(r0, r1, h, sides).translate(0, h / 2, 0);
export const dome = (r: number, squash = 1) => new SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, squash, 1);

/** A north Indian temple tower: ribbed sides that curve in, a ridged stone disc and a brass finial. */
export function shikhara(r: number, h: number) {
  const ribs = 96, rows = 30;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const band = 1 + (j % 2 ? 0.035 : 0);
    const R = r * (0.17 + 0.83 * Math.pow(Math.cos((t * Math.PI) / 2), 0.62)) * band;
    for (let i = 0; i <= ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      const square = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      const step = 1 + 0.085 * Math.sign(Math.cos(a * 12)) * Math.pow(Math.abs(Math.cos(a * 12)), 0.5) + (Math.cos(a * 4) > 0.75 ? 0.1 : 0);
      const k = R * (0.55 + 0.45 * Math.min(1.25, square)) * step;
      pos.push(Math.cos(a) * k, t * h, Math.sin(a) * k);
      uv.push((i / ribs) * r, (t * h) / 4);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < ribs; i++) {
    const a = j * (ribs + 1) + i, b = a + ribs + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** The ribbed stone disc that crowns a temple tower. */
export function amalaka(r: number) {
  const g = new SphereGeometry(1, 72, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), k = 1 + 0.09 * Math.abs(Math.cos(Math.atan2(z, x) * 12));
    p.setXYZ(i, x * r * k, p.getY(i) * r * 0.42, z * r * k);
  }
  g.computeVertexNormals();
  return g;
}
export const finial = (r: number) => new LatheGeometry([[0, 0], [1, 0.05], [1.12, 0.3], [0.95, 0.55], [0.3, 0.62], [0.2, 0.9], [0.5, 1.15], [0.55, 1.4], [0.2, 1.65], [0.12, 2.0], [0, 2.5]].map(([x, y]) => new Vector2(x * r, y * r)), 20);

/**
 * Stone lit from below by lamps on the steps, which is most of what makes a riverbank look real at night.
 * It costs nothing: the light is worked out from the height above the water.
 */
export function lit(material: MeshStandardMaterial, { warm = "#ffbf85", strength = 1.1, reach = 7, base = 0 } = {}) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uWarm = { value: new Color(warm) };
    s.uniforms.uUp = { value: new Vector3(strength, reach, base) };
    s.uniforms.uDawn = shared.uDawn;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot;").replace("#include <fog_vertex>", "#include <fog_vertex>\nvSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;\nuniform vec3 uWarm; uniform vec3 uUp; uniform float uDawn;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rise = max(vSpot.y - uUp.z, 0.0);
        float pools = 0.55 + 0.45 * sin(vSpot.z * 0.31 + sin(vSpot.x * 0.2) * 2.0) * sin(vSpot.z * 0.083 + 1.7);
        totalEmissiveRadiance += diffuseColor.rgb * uWarm * uUp.x * pools * exp(-rise / uUp.y) * (1.0 - 0.8 * uDawn);
        totalEmissiveRadiance *= mix(1.0, 0.55, uDawn);`);
  };
  return material;
}

export interface Spark { at: [number, number, number]; size: number; color: string; flicker?: number; fade?: number }
/** Many small lights drawn in one go: a hot centre and a wide halo, in the size a lamp would really have. */
export function sparks(list: Spark[], sprite: Texture, drift = 0) {
  const g = new BufferGeometry();
  const c = new Color();
  g.setAttribute("position", new Float32BufferAttribute(list.flatMap((s) => s.at), 3));
  g.setAttribute("color", new Float32BufferAttribute(list.flatMap((s) => c.set(s.color).toArray()), 3));
  g.setAttribute("aInfo", new Float32BufferAttribute(list.flatMap((s, i) => [s.size, s.flicker ?? 0.25, (i * 2.399) % 6.283, s.fade ?? 0.7]), 4));
  const m = new ShaderMaterial({
    uniforms: { uTime: shared.uTime, uScale: shared.uScale, uDawn: shared.uDawn, uFogDensity: shared.uFogDensity, uBoost: shared.uBoost, uMap: { value: sprite }, uDrift: { value: drift } },
    vertexShader: `
      attribute vec3 color; attribute vec4 aInfo;
      uniform float uTime, uScale, uDawn, uFogDensity, uDrift;
      varying vec3 vColor; varying float vGlow;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.13 + aInfo.z * 3.0) * uDrift;
        p.z += uTime * uDrift * 0.12;
        p.y += sin(uTime * 1.1 + aInfo.z * 5.0) * 0.03 * step(0.001, uDrift);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float flick = 1.0 - aInfo.y * (0.5 + 0.5 * sin(uTime * (5.0 + aInfo.z) + aInfo.z * 7.0) * sin(uTime * 2.3 + aInfo.z));
        float haze = exp(-pow(uFogDensity * -mv.z, 2.0) * 0.55);
        vColor = color; vGlow = flick * haze * (1.0 - aInfo.w * uDawn);
        gl_PointSize = clamp(aInfo.x * uScale / max(0.4, -mv.z), 1.6, 420.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uMap; uniform float uBoost; varying vec3 vColor; varying float vGlow;
      void main() {
        float a = texture2D(uMap, gl_PointCoord).a;
        gl_FragColor = vec4(mix(vColor, vec3(1.0, 0.95, 0.85), smoothstep(0.55, 1.0, a)) * a * vGlow * 1.6 * uBoost, a * vGlow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const p = new Points(g, m);
  p.frustumCulled = false;
  return p;
}

/** A Banaras rowing boat: a lofted hull with a raised bow and stern. */
export function hull(length = 9, beam = 1.15, inner = false) {
  const rows = 34, ring = 12;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const shrink = inner ? 0.9 : 1;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, end = Math.abs(2 * t - 1);
    const w = beam * Math.pow(Math.max(0.0001, 1 - Math.pow(end, 2.6)), 0.72) * shrink + 0.03;
    const top = 0.52 + 0.85 * Math.pow(end, 3.2), low = (inner ? 0.02 : -0.2) + 0.62 * Math.pow(end, 4);
    for (let i = 0; i <= ring; i++) {
      const a = (i / ring) * Math.PI, c = Math.cos(a), s = Math.sin(a);
      pos.push(-c * w * (0.62 + 0.38 * Math.pow(1 - s, 0.6)), top - (top - low) * Math.pow(s, 0.55), (t - 0.5) * length);
      uv.push((i / ring) * 1.6, t * 2.6);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < ring; i++) {
    const a = j * (ring + 1) + i, b = a + ring + 1;
    if (inner) idx.push(a, a + 1, b, b, a + 1, b + 1);
    else idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** Height and half width of the hull's rim, for things that sit on it. */
export function rim(t: number, beam = 1.15) {
  const end = Math.abs(2 * t - 1);
  return { w: beam * Math.pow(Math.max(0.0001, 1 - Math.pow(end, 2.6)), 0.72) + 0.03, y: 0.52 + 0.85 * Math.pow(end, 3.2) };
}

export function throwAway(root: Group) {
  root.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    for (const mat of m.material ? [m.material].flat() : []) {
      for (const v of Object.values(mat)) if (v && typeof v === "object" && (v as Texture).isTexture) (v as Texture).dispose();
      mat.dispose();
    }
  });
}
