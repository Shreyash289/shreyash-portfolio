import {
  AdditiveBlending, BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, DodecahedronGeometry, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, ShaderMaterial, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector3, type Texture,
} from "three";
import { amalaka, block, dome, finial, hull, lit, Pile, rim, riverTurn, riverX, shared, shikhara, sparks, tube, type Spark } from "./kit";
import { cladding, concrete, facade, offices, planks, puff, seeded, stone } from "./textures";

type Spot = [number, number, number];
const LAMP = "#ffb254", FLAME = "#ff9a3d", WHITE = "#ffe9c4", RED = "#ff3a22";

/** A point `off` metres to the side of the river's centre line. Negative is the left bank. */
const beside = (z: number, off: number, y = 0): Spot => [riverX(z) + off, y, z];

/** Varanasi: stone steps, palaces, temple towers, straw parasols and moored boats on the left bank. */
export function ghats(sprite: Texture) {
  const root = new Group(), rnd = seeded(77), lamps: Spark[] = [];
  const tex = stone();
  const steps = new Pile(lit(new MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.4, roughness: 0.92 }), { strength: 0.55, reach: 4.5 }));
  const walls = [0, 1, 2].map((i) => {
    const f = facade(31 + i * 7, 0.36);
    return new Pile(lit(new MeshStandardMaterial({ ...f, bumpScale: 5, roughness: 0.95, emissive: "#ffffff", emissiveIntensity: 1.5, color: ["#e8d6b8", "#d9b89a", "#d6cdb8"][i] }), { strength: 0.5, reach: 8, base: 5 }));
  });
  const shrine = new Pile(lit(new MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2, color: "#e6c4a4", roughness: 0.85 }), { strength: 0.85, reach: 13, base: 5 }));
  const brass = new Pile(new MeshStandardMaterial({ color: "#ffc45c", metalness: 0.9, roughness: 0.3, emissive: "#8a4d10", emissiveIntensity: 0.5 }));
  const straw = new Pile(lit(new MeshStandardMaterial({ color: "#c49a5c", roughness: 1, side: DoubleSide }), { strength: 1.3, reach: 5 }));
  const poles = new Pile(new MeshStandardMaterial({ color: "#3a2a1c", roughness: 0.9 }));
  const cloth = new Pile(lit(new MeshStandardMaterial({ color: "#ff6a1f", side: DoubleSide, roughness: 1 }), { strength: 0.4, reach: 40 }));
  const EDGE = -23, TOP = 5.16;

  for (let z = 66; z > -268; z -= 12) {
    const turn = riverTurn(z);
    for (let i = 0; i < 16; i++) steps.put(block(1.05, 2.4 + i * 0.36, 12.6, 6), beside(z, EDGE - i * 0.95, -2.6), turn);
    steps.put(block(12, 7.76, 12.6, 6), beside(z, EDGE - 15.2 - 5.6, -2.6), turn);
    for (let k = 0; k < 7; k++) {
      const s = 1 + Math.floor(rnd() * 13), dz = (rnd() - 0.5) * 12;
      lamps.push({ at: beside(z + dz, EDGE - s * 0.95, -0.02 + s * 0.36), size: 0.55 + rnd() * 0.3, color: FLAME, flicker: 0.45, fade: 0.8 });
    }
    // Lamp posts along the top, with strings of bulbs between them.
    const post = beside(z, EDGE - 16.4, TOP);
    poles.put(tube(0.09, 0.06, 5.4, 6), post);
    lamps.push({ at: [post[0], post[1] + 5.5, post[2]], size: 2.6, color: LAMP, flicker: 0.06, fade: 0.75 });
    for (let b = 1; b < 12; b++) {
      const t = b / 12;
      lamps.push({ at: beside(z - t * 12, EDGE - 16.4, TOP + 5.3 - Math.sin(t * Math.PI) * 1.3), size: 0.34, color: b % 3 ? "#ffcf7a" : "#ff7a4a", flicker: 0.15, fade: 0.85 });
    }
  }
  for (let z = 58; z > -262; z -= 7 + rnd() * 8) {
    const at = beside(z, EDGE - 1.5 - rnd() * 6, 0), r = 1.7 + rnd() * 1.1, up = 1 + Math.max(0, riverX(z) + EDGE - at[0]) * 0.38;
    steps.put(tube(r * 1.08, r, up + 2.2, 8), [at[0], -2.2, at[2]], rnd());
    for (let k = 0; k < (rnd() > 0.45 ? 2 : 1); k++) {
      const x = at[0] + (rnd() - 0.5) * r, zz = at[2] + (k ? 2.2 : 0);
      poles.put(tube(0.05, 0.04, 2.7, 5), [x, up, zz]);
      straw.put(new ConeGeometry(1.75, 0.55, 18, 1, true).rotateZ(0.16 + rnd() * 0.16), [x, up + 2.55, zz], rnd() * 6);
    }
    if (rnd() > 0.4) lamps.push({ at: [at[0], up + 0.5, at[2]], size: 1.5, color: FLAME, flicker: 0.4, fade: 0.8 });
  }

  // Palaces, shoulder to shoulder, with a taller row behind.
  for (let z = 72; z > -274; ) {
    const w = 9 + Math.floor(rnd() * 4) * 3, h = 8 + Math.floor(rnd() * 5) * 4, wall = walls[Math.floor(rnd() * 3)], c = z - w / 2;
    const back = 27 + rnd() * 3.5, turn = riverTurn(c), at = beside(c, EDGE - back + 2, TOP);
    const shift: [number, number] = [Math.floor(rnd() * 4) / 4, 0];
    wall.put(block(13, h, w, 16, shift), at, turn);
    wall.put(block(13.7, 0.7, w + 0.5, 16, shift), [at[0], TOP + h, at[2]], turn);
    const front = at[0] + 6.6;
    if (rnd() > 0.35) for (const s of [-1, 1]) {
      const zz = c + s * (w / 2 - 0.4);
      wall.put(tube(1.5, 1.5, h + 1.6, 8), [front, TOP, zz]);
      shrine.put(dome(1.7, 1.05), [front, TOP + h + 1.6, zz]);
      brass.put(finial(0.26), [front, TOP + h + 3.3, zz]);
    }
    if (rnd() > 0.3) {
      const y = TOP + 4 * (1 + Math.floor(rnd() * Math.max(1, h / 4 - 1)));
      wall.put(block(1.5, 3.2, 2.8, 16, [0.35, 0.02]), [front + 0.5, y, c]);
      shrine.put(dome(1.5, 0.8), [front + 0.4, y + 3.2, c]);
    }
    if (rnd() > 0.5) walls[2].put(block(12, h * (1.15 + rnd() * 0.5), w * 1.1, 16, [0.25, 0]), beside(c - 4, EDGE - back - 15 - rnd() * 9, TOP), turn);
    z -= w + (rnd() > 0.78 ? 3 : 0.2);
  }

  const temple = (z: number, off: number, r: number, h: number) => {
    const [x, , zz] = beside(z, off), y = TOP;
    shrine.put(block(r * 2.5, 2.6, r * 2.5, 4), [x, y, zz], 0.1);
    shrine.put(shikhara(r, h), [x, y + 2.6, zz], 0.1);
    shrine.put(tube(r * 0.17, r * 0.17, r * 0.24, 20), [x, y + 2.6 + h, zz]).put(amalaka(r * 0.42), [x, y + 2.6 + h + r * 0.34, zz]);
    brass.put(finial(r * 0.17), [x, y + 2.6 + h + r * 0.48, zz]);
    for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      shrine.put(shikhara(r * 0.42, h * 0.46), [x + dx * r * 0.86, y + 2.6, zz + dz * r * 0.86], 0.1);
      shrine.put(amalaka(r * 0.19), [x + dx * r * 0.86, y + 2.6 + h * 0.46 + r * 0.06, zz + dz * r * 0.86]);
      brass.put(finial(r * 0.08), [x + dx * r * 0.86, y + 2.6 + h * 0.46 + r * 0.12, zz + dz * r * 0.86]);
    }
    poles.put(tube(0.05, 0.03, 4.6, 5), [x + r * 0.3, y + 2.6 + h, zz]);
    const flag = new Shape();
    flag.moveTo(0, 0); flag.lineTo(2.1, 0.45); flag.lineTo(0, 0.95);
    cloth.put(new ExtrudeGeometry(flag, { depth: 0.02, bevelEnabled: false }), [x + r * 0.3, y + 2.6 + h + 3.6, zz], 0.5);
    for (let i = 0; i < 6; i++) lamps.push({ at: [x + r * 1.5, y + 0.4, zz + (i - 2.5) * r * 0.5], size: 1.1, color: FLAME, flicker: 0.4, fade: 0.8 });
  };
  temple(6, EDGE - 19.6, 2.9, 12.5);
  temple(-34, EDGE - 19, 3.7, 18.5);
  temple(-49, EDGE - 19.6, 2.2, 9.5);
  temple(-104, EDGE - 19.6, 3.2, 15);
  temple(-158, EDGE - 19, 4.3, 22);
  temple(-176, EDGE - 19.8, 2.4, 11);
  temple(-226, EDGE - 19.4, 3.3, 15.5);

  // The evening lamp ceremony: tall stands with many flames.
  for (let i = 0; i < 7; i++) {
    const [x, , z] = beside(-20 - i * 4.2, EDGE - 5.4);
    steps.put(block(1.8, 0.7, 1.8, 4), [x, 2, z]);
    poles.put(tube(0.05, 0.05, 1.7, 6), [x, 2.7, z]);
    for (let t = 0; t < 4; t++) for (let k = 0; k < 6 - t; k++) {
      const a = (k / (6 - t)) * 6.283, R = 0.5 - t * 0.11;
      lamps.push({ at: [x + Math.cos(a) * R, 3.4 + t * 0.34, z + Math.sin(a) * R], size: 0.62, color: FLAME, flicker: 0.6, fade: 0.7 });
    }
    lamps.push({ at: [x, 4, z], size: 5, color: "#ff8a30", flicker: 0.3, fade: 0.8 });
  }

  const wood = [[96, 60, 36], [58, 84, 74], [140, 66, 34]].map((c, i) => new Pile(lit(new MeshStandardMaterial({ ...planks(40 + i, c as Spot), bumpScale: 2, roughness: 0.85, side: DoubleSide }), { strength: 0.5, reach: 3 })));
  const shape = hull(8.4, 1.2);
  for (let z = 60; z > -270; z -= 4.5 + rnd() * 5) {
    const p = wood[Math.floor(rnd() * 3)], at = beside(z, EDGE + 2.6 + rnd() * 3.4, -0.02), turn = riverTurn(z) + (rnd() - 0.5) * 0.7 + (rnd() > 0.7 ? 1.2 : 0);
    p.put(shape, at, turn);
    if (rnd() > 0.6) lamps.push({ at: [at[0], 1.1, at[2]], size: 1.2, color: LAMP, flicker: 0.3 });
  }
  root.add(...[steps, ...walls, shrine, brass, straw, poles, cloth, ...wood].map((p) => p.mesh()), sparks(lamps, sprite));
  return root;
}

/** Skill First Labs was remote work, so it is a signal tower over a small town. */
export function town(sprite: Texture) {
  const root = new Group(), rnd = seeded(5), lamps: Spark[] = [];
  const kinds = [0, 1].map((i) => new Pile(lit(new MeshStandardMaterial({ ...offices(60 + i, 0.24, 14, 9), color: ["#e3c9a4", "#c9d2c0"][i], roughness: 0.9, emissive: "#ffffff", emissiveIntensity: 1.2 }), { strength: 1.5, reach: 4.5, base: 1 })));
  const tanks = new Pile(new MeshStandardMaterial({ color: "#1b1d1b", roughness: 0.6 }));
  const steel = new Pile(new MeshStandardMaterial({ color: "#9a4a36", roughness: 0.6, metalness: 0.5, emissive: "#3a1208", emissiveIntensity: 0.5 }));
  for (let z = -292; z > -392; z -= 7 + rnd() * 4) for (let row = 0; row < 3; row++) {
    if (rnd() > 0.85) continue;
    const w = 6 + rnd() * 5, h = 3.3 * (1 + Math.floor(rnd() * (2.4 + row * 1.8))), at = beside(z + rnd() * 3, -34 - row * 13 - rnd() * 4, 0.8);
    const wall = kinds[row % 2], turn = riverTurn(z), deep = 8 + rnd() * 3;
    wall.put(block(deep, h, w, 29.7, [Math.floor(rnd() * 14) / 14, Math.floor(rnd() * 9) / 9]), at, turn);
    wall.put(block(deep + 0.5, 0.35, w + 0.5, 90), [at[0], at[1] + h, at[2]], turn);
    // A stair room and a water tank on the roof, as on most houses here.
    if (rnd() > 0.35) wall.put(block(2.6, 2.3, 2.8, 90), [at[0] + (rnd() - 0.5) * 3, at[1] + h, at[2] + (rnd() - 0.5) * w * 0.5], turn);
    tanks.put(tube(0.7, 0.7, 1.3, 12), [at[0] + (rnd() - 0.5) * 4, at[1] + h + 0.3, at[2] + (rnd() - 0.5) * w * 0.7]);
    if (rnd() > 0.6) tanks.put(tube(0.04, 0.03, 4, 5), [at[0], at[1] + h, at[2]]);
    if (!row) { tanks.put(tube(0.06, 0.05, 4.4, 6), [at[0] + 7.4, 0, at[2]]); lamps.push({ at: [at[0] + 7.4, 4.5, at[2]], size: 2.6, color: LAMP, flicker: 0.05 }); }
  }
  const [tx, , tz] = beside(-352, -38), H = 64;
  const strut = (a: Vector3, b: Vector3, r: number) => {
    const g = new BoxGeometry(r, a.distanceTo(b), r);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()));
    steel.put(g, a.clone().add(b).multiplyScalar(0.5).toArray() as Spot);
  };
  const leg = (i: number, y: number) => {
    const r = 4.6 * Math.pow(1 - y / (H * 1.08), 1.25) + 0.45, a = Math.PI / 4 + (i * Math.PI) / 2;
    return new Vector3(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r);
  };
  for (let s = 0; s < 14; s++) for (let i = 0; i < 4; i++) {
    const y0 = H * (1 - Math.pow(1 - s / 14, 1.25)), y1 = H * (1 - Math.pow(1 - (s + 1) / 14, 1.25));
    strut(leg(i, y0), leg(i, y1), 0.26);
    strut(leg(i, y0), leg((i + 1) % 4, y1), 0.12);
    strut(leg((i + 1) % 4, y0), leg(i, y1), 0.12);
    strut(leg(i, y1), leg((i + 1) % 4, y1), 0.13);
  }
  strut(new Vector3(tx, H - 1, tz), new Vector3(tx, H + 9, tz), 0.2);
  for (let i = 0; i < 5; i++) steel.put(new SphereGeometry(1.25, 16, 6, 0, 6.3, 0, 1.05).rotateX(Math.PI / 2), [tx + (i % 2 ? 1.6 : -1.2), 44 + i * 3, tz + 1.4], i * 1.3);
  for (const y of [22, 43, H + 9]) lamps.push({ at: [tx, y, tz + 1], size: y > 60 ? 4.5 : 2.6, color: RED, flicker: 0.85, fade: 0.25 });
  root.add(...kinds.map((k) => k.mesh()), tanks.mesh(), steel.mesh(), sparks(lamps, sprite));
  return root;
}

const smokes: { sprite: Sprite; from: Vector3; speed: number; phase: number; grow: number; rise: number; lean: number; max: number }[] = [];
/** Smoke, spray and river mist: soft puffs that rise and fade, one after another. */
export function breathe(time: number) {
  for (const s of smokes) {
    const t = (time * s.speed + s.phase) % 1;
    s.sprite.position.set(s.from.x + s.lean * t, s.from.y + s.rise * t, s.from.z + s.lean * 0.25 * t);
    s.sprite.scale.setScalar(s.grow * (0.35 + t));
    s.sprite.material.opacity = s.max * Math.sin(Math.PI * Math.min(1, t * 1.02)) * (1 - t * 0.35);
  }
}
export const stillAir = () => { smokes.length = 0; };
function plume(root: Group, map: Texture, from: Spot, n: number, color: string, { grow = 14, rise = 26, lean = 10, speed = 0.05, max = 0.4 } = {}) {
  for (let i = 0; i < n; i++) {
    const sprite = new Sprite(new SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0, rotation: i * 1.7, fog: true }));
    root.add(sprite);
    smokes.push({ sprite, from: new Vector3(...from), speed, phase: i / n, grow, rise, lean, max });
  }
}

/** Rashmi Group: a steel plant on the right bank, with the furnace open. */
export function plant(sprite: Texture) {
  const root = new Group(), rnd = seeded(12), lamps: Spark[] = [], cloud = puff();
  const metal = new Pile(lit(new MeshStandardMaterial({ map: concrete(3), color: "#7d6a5a", roughness: 0.7, metalness: 0.35 }), { warm: "#ff8c42", strength: 2.1, reach: 12, base: 1 }));
  const shed = new Pile(lit(new MeshStandardMaterial({ ...cladding(90), color: "#d0b79c", roughness: 0.7, metalness: 0.25, emissive: "#ffffff", emissiveIntensity: 1.3 }), { warm: "#ff9a55", strength: 1.9, reach: 8, base: 1 }));
  const Z = -492, X = (z: number, off: number, y = 1): Spot => beside(z, off, y);
  metal.put(block(130, 3, 130, 16), X(Z, 98, -1.8));
  const roof = (w: number, h: number, d: number, at: Spot) => {
    const g = block(w, h, d, 24), uv = g.attributes.uv;
    // The texture is twice as wide as it is high, and its window strip sits just under the eaves.
    for (let i = 0; i < uv.count; i++) uv.setY(i, i >= 8 && i < 16 ? 0.02 : uv.getY(i) > 0.01 ? 1 : 1 - h / 12);
    shed.put(g, at, 0.05);
    const gable = new Shape();
    gable.moveTo(-w / 2 - 0.5, 0); gable.lineTo(0, w * 0.17); gable.lineTo(w / 2 + 0.5, 0);
    metal.put(new ExtrudeGeometry(gable, { depth: d + 1, bevelEnabled: false }).translate(0, 0, -d / 2 - 0.5), [at[0], at[1] + h, at[2]], 0.05);
    for (let k = -d / 2 + 5; k < d / 2; k += 9) metal.put(block(2.4, 1.5, 3, 16), [at[0], at[1] + h + w * 0.15, at[2] + k], 0.05);
  };
  roof(26, 13, 58, X(Z + 28, 64));
  roof(22, 19, 27, X(Z - 34, 62));
  roof(34, 17, 46, X(Z + 8, 108));
  // Furnace tower with walkways, and the big pipes that leave its top.
  const [fx, , fz] = X(Z - 4, 58);
  metal.put(tube(6.4, 5, 20, 28), [fx, 1, fz]).put(tube(5, 3, 9, 28), [fx, 21, fz]).put(tube(2.2, 2.2, 9, 18), [fx, 30, fz]);
  for (const y of [7, 13, 19, 25, 31]) {
    const r = y > 28 ? 4 : y > 20 ? 5.8 : 7.6;
    metal.put(tube(r, r, 0.3, 26), [fx, y, fz]).put(new TorusGeometry(r, 0.07, 5, 40).rotateX(Math.PI / 2), [fx, y + 1.2, fz]);
    for (let k = 0; k < 7; k++) lamps.push({ at: [fx + Math.cos(k * 0.9) * r, y + 1.4, fz + Math.sin(k * 0.9) * r], size: 1.1, color: k % 3 ? LAMP : WHITE, flicker: 0.04, fade: 0.55 });
  }
  const pipe = (a: Spot, b: Spot, r: number) => {
    const A = new Vector3(...a), B = new Vector3(...b), g = new CylinderGeometry(r, r, A.distanceTo(B), 14);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    metal.put(g, A.add(B).multiplyScalar(0.5).toArray() as Spot);
  };
  pipe([fx, 38, fz], [fx + 14, 45, fz - 3], 1.1);
  pipe([fx + 14, 45, fz - 3], [fx + 20, 16, fz - 5], 1.1);
  pipe([fx, 38, fz], [fx - 1, 43, fz + 9], 0.9);
  pipe([fx - 1, 43, fz + 9], [fx + 6, 10, fz + 17], 0.9);
  for (let i = 0; i < 3; i++) {
    const p = X(Z - 20 - i * 9, 74);
    metal.put(tube(3.6, 3.6, 22, 22), p).put(dome(3.6, 0.8), [p[0], 23, p[2]]);
    lamps.push({ at: [p[0] - 3.8, 24, p[2]], size: 1.8, color: WHITE, flicker: 0.05 });
  }
  // Conveyor climbing to the furnace.
  pipe([fx + 2, 27, fz + 2], [fx + 16, 3, fz + 48], 1.5);
  for (let i = 1; i < 5; i++) pipe([fx + 2 + i * 2.9, 27 - i * 5, fz + 2 + i * 9.4], [fx + 2 + i * 2.9, 0, fz + 2 + i * 9.4], 0.28);
  const bands = document.createElement("canvas");
  bands.width = 8; bands.height = 256;
  const k = bands.getContext("2d")!;
  for (let i = 0; i < 8; i++) { k.fillStyle = i > 4 ? "#77706a" : i % 2 ? "#d8d2c8" : "#a83226"; k.fillRect(0, i * 32, 8, 32); }
  const paint = new CanvasTexture(bands);
  paint.colorSpace = SRGBColorSpace;
  const stacks = new Pile(lit(new MeshStandardMaterial({ map: paint, roughness: 0.9 }), { warm: "#ff9a5a", strength: 1.1, reach: 18, base: 1 }));
  for (const [dz, off, h] of [[16, 88, 58], [-6, 96, 66], [-44, 84, 52]]) {
    const p = X(Z + dz, off);
    stacks.put(tube(2.4, 1.5, h, 22), p);
    lamps.push({ at: [p[0], h + 1, p[2]], size: 3.4, color: RED, flicker: 0.8, fade: 0.25 }, { at: [p[0] - 1.8, h * 0.6, p[2]], size: 2.2, color: RED, flicker: 0.8, fade: 0.25 });
    plume(root, cloud, [p[0], h + 2, p[2]], 11, "#a88d78", { grow: 26, rise: 34, lean: 34, speed: 0.032, max: 0.62 });
  }
  // The open furnace mouth, molten metal running from it, and flying sparks.
  const hot = new MeshBasicMaterial({ color: new Color("#ff6a14").multiplyScalar(2.6) });
  const mouth = new Mesh(new BoxGeometry(0.5, 4.2, 5), hot);
  mouth.position.set(fx - 6.3, 4.2, fz);
  const run = new Mesh(new BoxGeometry(13, 0.25, 0.9), new MeshBasicMaterial({ color: new Color("#ffb03a").multiplyScalar(2.4) }));
  run.position.set(fx - 12.4, 1.6, fz + 1);
  root.add(mouth, run);
  lamps.push({ at: [fx - 7, 4.4, fz], size: 30, color: "#ff6a1c", flicker: 0.28, fade: 0.45 }, { at: [fx - 14, 2, fz + 1], size: 13, color: "#ff8a2c", flicker: 0.35, fade: 0.45 });
  plume(root, cloud, [fx - 7, 6, fz], 6, "#c8602a", { grow: 13, rise: 17, lean: 4, speed: 0.09, max: 0.42 });
  for (let i = 0; i < 40; i++) lamps.push({ at: X(Z + 58 - rnd() * 116, 46 + rnd() * 60, 2.4 + rnd() * 15), size: 1.2 + rnd(), color: rnd() > 0.35 ? LAMP : WHITE, flicker: 0.05, fade: 0.6 });
  root.add(metal.mesh(), shed.mesh(), stacks.mesh(), sparks(lamps, sprite), embers([fx - 8, 3.4, fz], sprite));
  return root;
}

function embers(from: Spot, sprite: Texture) {
  const rnd = seeded(8), n = 130;
  const p = sparks(Array.from({ length: n }, () => ({ at: from, size: 0.42 + rnd() * 0.3, color: rnd() > 0.5 ? "#ffb347" : "#ff7a1e", flicker: 0.5, fade: 0.4 })), sprite);
  const m = p.material as ShaderMaterial;
  m.vertexShader = m.vertexShader.replace("vec3 p = position;", `
    float life = fract(uTime * (0.35 + fract(aInfo.z * 1.7) * 0.3) + aInfo.z * 5.3);
    vec3 v = vec3(-5.5 - 6.0 * fract(aInfo.z * 3.1), 5.0 + 8.0 * fract(aInfo.z * 7.7), (fract(aInfo.z * 13.3) - 0.5) * 11.0);
    vec3 p = position + v * life + vec3(0.0, -8.5 * life * life, 0.0);`).replace("vGlow = flick", "vGlow = (1.0 - life) * flick");
  return p;
}

/** NHPC: a concrete gravity dam with its spillway open, lit by floodlights. */
export function dam(sprite: Texture) {
  const root = new Group(), rnd = seeded(33), lamps: Spark[] = [], cloud = puff(6);
  const L = 210, H = 58, RUN = 42;
  const grey = new Pile(lit(new MeshStandardMaterial({ map: concrete(), color: "#d5d2c6", roughness: 0.95 }), { warm: "#ffe6c4", strength: 0.62, reach: 38, base: 0 }));
  const profile = new Shape();
  profile.moveTo(-9, -4); profile.lineTo(-9, H); profile.lineTo(0, H); profile.lineTo(0, H - 5); profile.lineTo(RUN, -4);
  const body = new ExtrudeGeometry(profile, { depth: L, bevelEnabled: false });
  const uv = body.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 24, uv.getY(i) / 24);
  body.translate(0, 0, -L / 2);
  grey.put(body);
  const BAYS = 7, W = 11.5, first = (-(BAYS - 1) / 2) * W;
  for (let i = 0; i <= BAYS; i++) {
    const z = first - W / 2 + i * W;
    grey.put(block(16, 13, 2.2, 12), [-1, H - 6, z]);
    const fin = new Shape();
    fin.moveTo(0, H - 5); fin.lineTo(5, H - 5); fin.lineTo(RUN + 5, -4); fin.lineTo(RUN - 2, -4);
    grey.put(new ExtrudeGeometry(fin, { depth: 1.5, bevelEnabled: false }), [0, 0, z - 0.75]);
    lamps.push({ at: [6, H + 8, z], size: 4.4, color: WHITE, flicker: 0.03, fade: 0.5 });
  }
  grey.put(block(9, 1.6, L, 12), [-4.5, H + 7, 0]);
  grey.put(block(15, 15, 66, 12), [RUN + 6, 0, -70]);
  for (let i = 0; i < 26; i++) lamps.push({ at: [1, H + 10, -L / 2 + (i * L) / 25], size: 2.6, color: LAMP, flicker: 0.03, fade: 0.55 });
  const house = new Pile(new MeshStandardMaterial({ ...offices(71, 0.7, 14, 5), roughness: 0.9, emissive: "#ffffff", emissiveIntensity: 1.5 }));
  house.put(block(0.4, 11, 62, 26), [RUN + 13.7, 2, -70]);

  // Falling water: bright where it breaks, running down the slope.
  const fall = new PlaneGeometry(1, 1, 1, 24);
  const fallMat = new ShaderMaterial({
    uniforms: { uTime: shared.uTime, uDawn: shared.uDawn, uFog: shared.uFog, uFogDensity: shared.uFogDensity },
    vertexShader: `varying vec2 vUv; varying float vDepth; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform float uTime, uDawn, uFogDensity; uniform vec3 uFog; varying vec2 vUv; varying float vDepth;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float down = 1.0 - vUv.y;
        float t = uTime * 1.5;
        float n = noise(vec2(vUv.x*16.0, down*7.0 - t*2.0)) * 0.5 + noise(vec2(vUv.x*42.0, down*15.0 - t*4.0)) * 0.3 + noise(vec2(vUv.x*90.0, down*34.0 - t*8.0)) * 0.2;
        float foam = smoothstep(0.25, 0.85, n + down * 0.35);
        vec3 c = mix(vec3(0.20,0.27,0.26), vec3(1.0,0.95,0.86), foam);
        c *= mix(0.85, 0.62, uDawn) * (0.7 + 0.5 * exp(-down * 1.5) + 0.5 * exp(-(1.0 - down) * 5.0));
        float fog = 1.0 - exp(-pow(uFogDensity * vDepth, 2.0));
        float side = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
        gl_FragColor = vec4(mix(c, uFog, fog), side * (0.72 + 0.28 * foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, side: DoubleSide,
  });
  const slope = Math.hypot(RUN, H - 1);
  for (let i = 0; i < BAYS; i++) {
    const m = new Mesh(fall, fallMat);
    m.scale.set(W - 2.4, slope, 1);
    m.rotation.set(0, Math.PI / 2, 0);
    m.rotateX(-Math.atan2(RUN, H - 1));
    m.position.set(RUN / 2 + 0.9, (H - 5) / 2 - 1.6, first + i * W);
    root.add(m);
    plume(root, cloud, [RUN + 4, 1, first + i * W], 4, "#e9e2d2", { grow: 21, rise: 13, lean: 13, speed: 0.13 + rnd() * 0.04, max: 0.36 });
  }
  for (let i = 0; i < 9; i++) lamps.push({ at: [RUN + 9, 2.4, first - 8 + i * 12], size: 6, color: "#ffe2b0", flicker: 0.05, fade: 0.55 });
  root.add(grey.mesh(), house.mesh(), sparks(lamps, sprite));
  root.position.set(-138, 0, -742);
  root.rotation.y = -0.8;
  return root;
}

/** Dark hills. Each is a ridge with layers of smaller bumps, so the skyline is uneven like a real one. */
export function hills() {
  const mat = new MeshStandardMaterial({ color: "#26302a", roughness: 1 });
  const pile = new Pile(mat), rnd = seeded(2);
  const ridge = (x: number, z: number, long: number, wide: number, high: number, turn: number) => {
    const g = new PlaneGeometry(wide, long, 14, 46).rotateX(-Math.PI / 2), p = g.attributes.position, a = rnd() * 9;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (wide / 2), v = p.getZ(i) / (long / 2), zz = p.getZ(i);
      const crest = 0.62 + 0.2 * Math.sin(zz * 0.031 + a) + 0.12 * Math.sin(zz * 0.083 + a * 2) + 0.06 * Math.sin(zz * 0.21 + a * 3);
      p.setY(i, high * crest * Math.pow(Math.max(0, 1 - u * u), 1.3) * Math.pow(Math.max(0, 1 - v * v), 0.6) + Math.sin(p.getX(i) * 0.4 + zz * 0.3) * 0.7 - 2.5);
    }
    g.computeVertexNormals();
    pile.put(g, [x, 0, z], turn);
  };
  // Low sandbank and tree line across from the ghats.
  ridge(82, -110, 420, 66, 6, 0); ridge(150, -120, 520, 80, 15, 0); ridge(-120, -100, 460, 90, 30, 0);
  ridge(-88, -345, 170, 110, 9, 0); ridge(-170, -350, 260, 120, 42, 0.1); ridge(84, -330, 200, 80, 14, 0);
  ridge(170, -500, 300, 130, 46, 0); ridge(-96, -480, 200, 120, 40, 0.1); ridge(-190, -500, 220, 140, 72, 0.1);
  ridge(-262, -640, 230, 130, 98, -0.8); ridge(-235, -845, 330, 170, 128, -0.8);
  ridge(96, -650, 230, 120, 62, 0); ridge(190, -680, 300, 160, 104, 0); ridge(78, -770, 150, 80, 30, 0.1);
  return pile.mesh();
}

/** Chennai: the river meets the sea, with a lighthouse, a breakwater and fishing boats. */
export function coast(sprite: Texture) {
  const root = new Group(), rnd = seeded(19), lamps: Spark[] = [];
  const c = document.createElement("canvas");
  c.width = 16; c.height = 256;
  const k = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? "#c23a2a" : "#efe6d8"; k.fillRect(0, i * 32, 16, 32); }
  const paint = new CanvasTexture(c);
  paint.colorSpace = SRGBColorSpace;
  const [x, , z] = beside(-905, -41);
  const tower = new Pile(lit(new MeshStandardMaterial({ map: paint, roughness: 0.8 }), { strength: 0.5, reach: 12, base: 3 }));
  tower.put(tube(4.1, 2.7, 42, 30), [x, 3, z]);
  const dark = new Pile(new MeshStandardMaterial({ color: "#2b2622", roughness: 0.7, metalness: 0.3 }));
  dark.put(tube(4, 4, 0.7, 30), [x, 45, z]).put(new TorusGeometry(3.9, 0.08, 6, 40).rotateX(Math.PI / 2), [x, 47, z]).put(tube(2, 2, 0.5, 20), [x, 49.7, z]).put(dome(2.2, 0.9), [x, 50, z]).put(tube(0.1, 0.05, 3, 6), [x, 52, z]);
  const lantern = new Mesh(new CylinderGeometry(1.7, 1.7, 4, 20), new MeshBasicMaterial({ color: new Color("#ffd58a").multiplyScalar(1.7) }));
  lantern.position.set(x, 47.8, z);
  lamps.push({ at: [x, 47.8, z], size: 24, color: "#ffcf80", flicker: 0.05, fade: 0.35 });
  const beam = new Group();
  const cone = new CylinderGeometry(0.8, 9, 120, 24, 1, true).translate(0, -60, 0).rotateZ(Math.PI / 2);
  const light = new ShaderMaterial({
    uniforms: { uDawn: shared.uDawn },
    vertexShader: "varying float vD; varying vec3 vN; varying vec3 vV; void main(){ vD = length(position)/120.0; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "uniform float uDawn; varying float vD; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN,vV)), 1.6); gl_FragColor = vec4(vec3(1.0,0.86,0.58), e*pow(1.0-vD,2.0)*0.34*(1.0-0.55*uDawn));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  });
  beam.add(new Mesh(cone, light), new Mesh(cone.clone().rotateY(Math.PI), light));
  beam.position.copy(lantern.position);

  const rock = new InstancedMesh(new DodecahedronGeometry(1.5, 0), new MeshStandardMaterial({ map: stone(8), color: "#7a6f62", roughness: 1 }), 520);
  const o = new Object3D();
  for (let i = 0; i < 520; i++) {
    const right = i % 5 === 0, t = rnd();
    const a = right ? beside(-800 - t * 74, 40 + t * 9) : beside(-798 - t * 128, -39 - Math.sin(t * 2.4) * 5);
    o.position.set(a[0] + (rnd() - 0.5) * 8, -0.7 + rnd() * 2.7, a[2] + (rnd() - 0.5) * 7);
    o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    o.scale.setScalar(0.6 + rnd() * 1.1);
    o.updateMatrix();
    rock.setMatrixAt(i, o.matrix);
  }
  const boats = new Pile(new MeshStandardMaterial({ ...planks(51, [120, 58, 34]), roughness: 0.9, side: DoubleSide }));
  for (const [bx, bz, r] of [[26, -884, 0.5], [47, -930, 1.1], [-14, -985, 1.9], [70, -1010, 0.2], [16, -1060, 2.4]]) {
    boats.put(hull(9, 1.3), [bx, 0, bz], r);
    dark.put(tube(0.07, 0.04, 4.6, 6), [bx, 0.4, bz]);
    lamps.push({ at: [bx, 4.6, bz], size: 1.8, color: LAMP, flicker: 0.1, fade: 0.6 });
  }
  root.add(tower.mesh(), dark.mesh(), lantern, beam, rock, boats.mesh(), sparks(lamps, sprite));
  return { root, turn: (time: number) => { beam.rotation.y = time * 0.5; } };
}

export { rim, Matrix4 };
