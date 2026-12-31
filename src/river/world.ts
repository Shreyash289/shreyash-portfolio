import {
  ACESFilmicToneMapping, BackSide, Color, DirectionalLight, DoubleSide, FogExp2, Group, HalfFloatType, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, PointLight, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, type Texture,
} from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { dome, hull, Pile, rim, riverTurn, riverX, shared, sparks, throwAway, tube, type Spark } from "./kit";
import { breathe, coast, dam, ghats, hills, plant, stillAir, town } from "./places";
import { glow, planks, ripples, seeded } from "./textures";

export interface World {
  /** Where the boat is on its journey, from 0 to 1. */
  go(progress: number): void;
  /** Stops drawing while the scene is off the screen. */
  rest(asleep: boolean): void;
  dispose(): void;
}

/** Where the boat is at each point of the journey, and where the passenger looks: progress, z, turn of the head, tilt, brightness of the sky. */
const ROUTE: [p: number, z: number, look: number, tilt: number, dawn: number][] = [
  [0, 27, 0, 0.045, 0.1], [0.1, -6, 0.08, 0.05, 0.12], [0.2, -88, 0.42, 0.06, 0.16], [0.3, -168, 0.34, 0.06, 0.2],
  [0.37, -268, 0.34, 0.14, 0.25], [0.47, -318, 0.5, 0.17, 0.31], [0.54, -414, -0.5, 0.15, 0.38], [0.655, -458, -0.66, 0.17, 0.46],
  [0.72, -566, 0.5, 0.1, 0.52], [0.8, -622, 0.84, 0.12, 0.6], [0.88, -775, 0.14, 0.05, 0.78], [1, -858, 0.02, 0.05, 1],
];
function route(p: number) {
  let i = 0;
  while (i < ROUTE.length - 2 && p > ROUTE[i + 1][0]) i++;
  const a = ROUTE[i], b = ROUTE[i + 1], t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0])));
  const s = t * t * (3 - 2 * t), mix = (k: number, e: number) => a[k] + (b[k] - a[k]) * e;
  // Position eases less than the head does, so the boat never seems to stop.
  return { z: mix(1, t * 0.7 + s * 0.3), look: mix(2, s), tilt: mix(3, s), dawn: mix(4, t) };
}

const SKY = `
  varying vec3 vDir;
  uniform float uTime, uDawn; uniform vec3 uSun;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+17.0; a*=0.5; } return s; }
  void main(){
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0), sun = max(dot(d, uSun), 0.0);
    vec3 night = mix(vec3(0.030,0.052,0.052), vec3(0.003,0.011,0.014), pow(h, 0.36));
    night += vec3(0.20,0.085,0.030) * exp(-h * 9.0) * (0.30 + 0.70 * pow(sun, 2.0));
    vec3 day = mix(vec3(0.95,0.37,0.12), vec3(0.62,0.33,0.22), smoothstep(0.0, 0.17, h));
    day = mix(day, vec3(0.13,0.24,0.25), smoothstep(0.10, 0.62, h));
    day += vec3(0.9,0.34,0.08) * pow(sun, 9.0) * 0.34 + vec3(1.0,0.60,0.24) * pow(sun, 160.0) * 0.55;
    vec3 c = mix(night, day, smoothstep(0.08, 1.0, uDawn));
    vec2 q = d.xz / (h + 0.13);
    float cloud = smoothstep(0.46, 0.86, fbm(q * vec2(0.62, 1.7) + uTime * 0.004));
    vec3 lit = mix(vec3(0.014,0.021,0.021), mix(vec3(0.42,0.27,0.22), vec3(1.25,0.44,0.16), pow(sun, 3.0)), smoothstep(0.1, 1.0, uDawn));
    c = mix(c, lit, cloud * 0.72 * smoothstep(0.015, 0.16, h) * (1.0 - smoothstep(0.55, 1.0, h)));
    vec2 g = vec2(atan(d.x, d.z) * 150.0, d.y * 190.0), id = floor(g);
    float r = hash(id);
    if (r > 0.975) { vec2 f = fract(g) - 0.5 - (vec2(hash(id+3.1), hash(id+7.7)) - 0.5) * 0.6; c += vec3(1.0,0.92,0.80) * smoothstep(0.16, 0.0, length(f)) * (0.3 + 0.7 * hash(id+1.3)) * (0.75 + 0.25 * sin(uTime * 2.0 + r * 900.0)) * (1.0 - cloud) * smoothstep(0.42, 0.12, uDawn) * smoothstep(0.03, 0.22, h); }
    float disc = smoothstep(0.99945, 0.99975, dot(d, uSun));
    c += vec3(3.4,1.9,0.8) * disc * smoothstep(0.5, 0.95, uDawn);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** The name, made of light bulbs like the boards put up for festivals, on a bamboo gate across the river. */
function gate(name: string, tall: boolean, sprite: Texture) {
  const root = new Group(), lamps: Spark[] = [], bulbs: Spark[] = [];
  const words = tall ? name.toUpperCase().split(" ") : [name.toUpperCase()];
  const c = document.createElement("canvas"), k = c.getContext("2d", { willReadFrequently: true })!;
  const PX = 26, font = `700 ${PX}px Khand, "Arial Narrow", sans-serif`;
  k.font = font;
  const wide = Math.max(...words.map((w) => k.measureText(w).width));
  const width = tall ? 15.5 : 37, cell = width / wide, line = PX * 0.84;
  c.width = Math.ceil(wide) + 4; c.height = Math.ceil(line * words.length) + 6;
  k.font = font; k.fillStyle = "#fff"; k.textAlign = "center"; k.textBaseline = "alphabetic";
  words.forEach((w, i) => k.fillText(w, c.width / 2, line * (i + 1) - 2));
  const px = k.getImageData(0, 0, c.width, c.height).data, H = c.height * cell, base = tall ? 7.2 : 8.4;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++)
    if (px[(y * c.width + x) * 4 + 3] > 118) bulbs.push({ at: [(x - c.width / 2) * cell, base + H - y * cell, 0], size: cell * 3.4, color: (x + y) % 9 ? "#ffb650" : "#ff8a38", flicker: 0.1, fade: 0.45 });
  const lights = sparks(bulbs, sprite);
  const m = lights.material as ShaderMaterial;
  m.uniforms.uOn = { value: 0 };
  // The bulbs come on from left to right, and a slow shimmer keeps running through them.
  m.vertexShader = m.vertexShader.replace("uniform float uTime", "uniform float uOn; uniform float uTime").replace("vGlow = flick", `
    float along = position.x / ${width.toFixed(1)} + 0.5;
    float on = smoothstep(0.0, 0.05, uOn * 1.15 - along - fract(aInfo.z * 3.7) * 0.09);
    float run = 0.72 + 0.28 * smoothstep(0.86, 1.0, sin(along * 9.0 - uTime * 1.3 + position.y * 0.25));
    vGlow = 1.9 * on * run * flick`);
  const bamboo = new Pile(new MeshStandardMaterial({ color: "#8a6a3a", roughness: 0.8, emissive: "#5a3510", emissiveIntensity: 0.35 }));
  const half = width / 2 + 1.6, top = base + H + 1.6;
  const pole = (a: Vector3, b: Vector3, r = 0.09) => {
    const g = tube(r, r * 0.8, a.distanceTo(b), 7), o = new Object3D();
    o.position.copy(a); o.up.set(0, 0, 1); o.lookAt(b); o.rotateX(Math.PI / 2); o.updateMatrix();
    g.applyMatrix4(o.matrix);
    bamboo.put(g);
  };
  for (const s of [-1, 1]) {
    for (const [dx, dz] of [[0, 0.7], [0, -0.7], [1.3, 0]]) pole(new Vector3(s * (half + dx * 1.4), -1, dz * 1.6), new Vector3(s * (half + dx * 0.5), top + 1, dz * 0.5), 0.13);
    for (let y = 1.4; y < top; y += 2.2) { pole(new Vector3(s * half, y, 1), new Vector3(s * (half + 1.6), y + 1.3, 0), 0.06); pole(new Vector3(s * half, y, -1), new Vector3(s * (half + 1.6), y + 1.3, 0), 0.06); }
    for (let y = 1; y < top; y += 0.55) lamps.push({ at: [s * half, y, 0.5], size: 0.4, color: Math.round(y / 0.55) % 3 ? "#ffcf7a" : "#ff6a3a", flicker: 0.25, fade: 0.7 });
  }
  for (const y of [base - 0.9, top]) for (const z of [0.25, -0.25]) pole(new Vector3(-half - 0.8, y, z), new Vector3(half + 0.8, y, z), 0.1);
  for (let x = -half + 2; x < half; x += 2.6) { pole(new Vector3(x, base - 0.9, -0.3), new Vector3(x + 1.3, top, -0.3), 0.045); pole(new Vector3(x + 1.3, base - 0.9, -0.3), new Vector3(x, top, -0.3), 0.045); }
  for (let x = -half; x <= half; x += 0.42) {
    const swag = Math.abs(Math.sin((x / half) * Math.PI * (tall ? 2 : 4))) * 0.9;
    lamps.push({ at: [x, top + 0.95 - swag * 0.7, 0.3], size: 0.36, color: Math.round(x / 0.42) % 4 ? "#ffd58c" : "#ff5a3a", flicker: 0.25, fade: 0.75 });
    lamps.push({ at: [x, base - 1.2 - swag, 0.3], size: 0.36, color: "#ffb75a", flicker: 0.25, fade: 0.75 });
  }
  root.add(bamboo.mesh(), lights, sparks(lamps, sprite));
  return { root, on: (v: number) => { m.uniforms.uOn.value = v; } };
}

/** The boat you sit in: weathered planks, a painted rim, a marigold garland and a brass lantern. */
function ownBoat(sprite: Texture) {
  const root = new Group(), rnd = seeded(6), LEN = 9.4, BEAM = 1.5;
  const wood = planks(2), deckWood = planks(14, [128, 88, 54]);
  const outer = new Mesh(hull(LEN, BEAM), new MeshStandardMaterial({ ...planks(9, [40, 92, 78]), bumpScale: 3, roughness: 0.7, side: DoubleSide }));
  const inside = new Mesh(hull(LEN * 0.985, BEAM, true), new MeshStandardMaterial({ ...wood, bumpScale: 4, roughness: 0.82, side: DoubleSide }));
  const edge = new Pile(new MeshStandardMaterial({ map: planks(20, [176, 52, 30]).map, roughness: 0.55 }));
  const N = 60, side = (t: number, s: number) => { const r = rim(t, BEAM); return new Vector3(s * r.w * 0.985, r.y + 0.03, (0.5 - t) * LEN); };
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const a = side(i / N, s), b = side((i + 1) / N, s), g = tube(0.055, 0.055, a.distanceTo(b) * 1.1, 8), o = new Object3D();
    o.position.copy(a); o.lookAt(b); o.rotateX(Math.PI / 2); o.updateMatrix();
    g.applyMatrix4(o.matrix);
    edge.put(g);
  }
  const deck = new Pile(new MeshStandardMaterial({ ...deckWood, bumpScale: 4, roughness: 0.78 }));
  // The front deck, cut to the shape of the bow.
  const g = new PlaneGeometry(1, 1, 12, 22).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const t = 0.655 + (0.5 - p.getZ(i)) * 0.325, r = rim(t, BEAM), x = p.getX(i) * 2;
    p.setXYZ(i, x * r.w * 0.96, r.y - 0.07 + (1 - x * x) * 0.07, (0.5 - t) * LEN);
    uv.setXY(i, x * r.w * 0.45, t * 3.4);
  }
  g.computeVertexNormals();
  deck.put(g);
  for (const z of [0.4, 2.2]) { const r = rim(0.5 - z / LEN, BEAM); const b = new PlaneGeometry(r.w * 1.86, 0.42, 1, 1).rotateX(-Math.PI / 2); deck.put(b, [0, r.y - 0.12, z]); }

  // Marigolds on a thread, hung along both sides of the bow.
  const flowers = new InstancedMesh(new SphereGeometry(0.062, 10, 8), new MeshStandardMaterial({ roughness: 0.95, emissive: "#ff7a10", emissiveIntensity: 0.1 }), 560);
  const o = new Object3D(), col = new Color();
  for (let i = 0; i < 560; i++) {
    const s = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 280, t = 0.6 + u * 0.4, q = side(Math.min(0.999, t), s), hang = Math.abs(Math.sin(u * Math.PI * 9)) * 0.12;
    o.position.set(q.x - s * 0.035 + (rnd() - 0.5) * 0.05, q.y + 0.075 - hang + (rnd() - 0.5) * 0.03, q.z + (rnd() - 0.5) * 0.02);
    o.scale.setScalar(0.72 + rnd() * 0.5);
    o.rotation.set(rnd() * 6, rnd() * 6, 0);
    o.updateMatrix();
    flowers.setMatrixAt(i, o.matrix);
    flowers.setColorAt(i, col.set(rnd() > 0.34 ? "#ff8a12" : "#ffc62e").multiplyScalar(0.8 + rnd() * 0.4));
  }

  // The lantern hangs from a bent iron rod at the bow and swings with the boat.
  const iron = new MeshStandardMaterial({ color: "#c08a3e", metalness: 0.85, roughness: 0.32 });
  const bow = rim(0.94, BEAM), stand = new Group();
  stand.position.set(0.02, bow.y, -0.44 * LEN);
  stand.add(new Mesh(tube(0.028, 0.02, 1.05, 8), iron));
  const arm = new Mesh(tube(0.018, 0.018, 0.42, 6).rotateZ(Math.PI / 2), iron);
  arm.position.set(0, 1.03, 0);
  stand.add(arm);
  const lantern = new Group();
  lantern.position.set(-0.4, 1.02, 0);
  const body = new Pile(iron);
  body.put(tube(0.006, 0.006, 0.16, 5), [0, -0.16, 0]).put(tube(0.12, 0.03, 0.09, 6), [0, -0.25, 0]).put(tube(0.13, 0.13, 0.025, 6), [0, -0.265, 0]).put(tube(0.13, 0.13, 0.03, 6), [0, -0.56, 0]).put(dome(0.05), [0, -0.17, 0]);
  for (let i = 0; i < 6; i++) body.put(tube(0.008, 0.008, 0.28, 5), [Math.cos((i / 6) * 6.283) * 0.118, -0.54, Math.sin((i / 6) * 6.283) * 0.118]);
  const flame = new Mesh(new SphereGeometry(0.038, 12, 10).scale(1, 1.8, 1), new MeshBasicMaterial({ color: new Color("#ffb347").multiplyScalar(3) }));
  flame.position.y = -0.43;
  const halo = sparks([{ at: [0, -0.42, 0], size: 0.8, color: "#ff9a3c", flicker: 0.18, fade: 0.6 }], sprite);
  const lamp = new PointLight("#ffa04a", 7, 9, 1.7);
  lamp.position.y = -0.4;
  lantern.add(body.mesh(), flame, halo, lamp);
  stand.add(lantern);

  // A small oil lamp on the deck.
  const diya = new Group(), dr = rim(0.8, BEAM);
  diya.position.set(0.3, dr.y - 0.01, -0.3 * LEN);
  diya.add(new Mesh(tube(0.05, 0.1, 0.045, 16), new MeshStandardMaterial({ color: "#a9532a", roughness: 0.9 })), sparks([{ at: [0, 0.09, 0], size: 0.55, color: "#ff9a3c", flicker: 0.35, fade: 0.6 }], sprite));
  root.add(outer, inside, edge.mesh(), deck.mesh(), flowers, stand, diya);
  return {
    root,
    sway(time: number, dawn: number) {
      lantern.rotation.set(Math.sin(time * 1.25) * 0.09, 0, Math.sin(time * 0.93 + 1) * 0.12);
      const f = 0.86 + 0.14 * Math.sin(time * 11) * Math.sin(time * 6.3);
      lamp.intensity = 7 * f * (1 - 0.7 * dawn);
      flame.scale.y = 0.9 + 0.2 * f;
    },
  };
}

/** Lamps on leaves, set on the water by the thousand on festival nights. */
function floating(sprite: Texture, n: number) {
  const rnd = seeded(91), list: Spark[] = [], halos: Spark[] = [];
  for (let i = 0; i < n; i++) {
    const z = 40 - Math.pow(rnd(), 1.15) * 330, off = -20 + Math.pow(rnd(), 1.4) * 50;
    const at: [number, number, number] = [riverX(z) + (Math.abs(off) < 3 ? off + 5 : off), 0.16, z];
    list.push({ at, size: 0.42 + rnd() * 0.2, color: "#ffab4d", flicker: 0.4, fade: 0.8 });
    if (i % 4 === 0) halos.push({ at, size: 1.9, color: "#ff7f2a", flicker: 0.4, fade: 0.9 });
  }
  const g = new Group();
  g.add(sparks(list, sprite, 0.7), sparks(halos, sprite, 0.7));
  return g;
}

/** Birds leaving their roost as the sun comes up. */
function birds(n: number) {
  const rnd = seeded(17), g = new PlaneGeometry(1, 0.26, 2, 1).rotateX(-Math.PI / 2);
  const m = new MeshBasicMaterial({ color: "#1a1512", side: DoubleSide, transparent: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.uTime;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat ph = float(gl_InstanceID) * 1.7; transformed.y += abs(position.x) * sin(uTime * 7.0 + ph) * 1.1; transformed.z += abs(position.x) * 0.35;");
  };
  const flock = new InstancedMesh(g, m, n), seeds = Array.from({ length: n }, () => [rnd() * 60 - 30, rnd() * 16, rnd() * 50, 0.7 + rnd() * 0.6]), o = new Object3D();
  flock.frustumCulled = false;
  return {
    flock,
    fly(time: number, dawn: number) {
      m.opacity = Math.max(0, Math.min(1, (dawn - 0.55) * 5));
      flock.visible = m.opacity > 0;
      if (!flock.visible) return;
      seeds.forEach(([x, y, z, s], i) => {
        const t = ((time * 5 * s + z * 6) % 260) - 130;
        o.position.set(t + x, 22 + y + Math.sin(time * 0.6 + i) * 1.6, -985 - z - x * 0.4);
        o.rotation.y = -Math.PI / 2;
        o.scale.setScalar(1.5 * s);
        o.updateMatrix();
        flock.setMatrixAt(i, o.matrix);
      });
      flock.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createWorld(canvas: HTMLCanvasElement, name: string, onReady: () => void): World {
  const small = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: small, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6);

  shared.uBoost.value = small ? 1.9 : 1;

  const scene = new Scene(), camera = new PerspectiveCamera(52, 1, 0.12, 2600), root = new Group();
  const sprite = glow();
  scene.add(root);
  const haze = new FogExp2("#101a18", shared.uFogDensity.value), fog = haze.color;
  scene.fog = haze;
  shared.uFog.value = fog;

  const sun = new Vector3(-0.13, 0.02, -1).normalize();
  const sky = new Mesh(new SphereGeometry(2000, 40, 24), new ShaderMaterial({ uniforms: { uTime: shared.uTime, uDawn: shared.uDawn, uSun: { value: sun } }, vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: SKY, side: BackSide, depthWrite: false, fog: false }));
  sky.renderOrder = -10;
  const air = new HemisphereLight("#6f8a86", "#3a2a1a", 0.35), beam = new DirectionalLight("#ffc090", 0);
  scene.add(sky, air, beam, beam.target);

  const water = new Water(new PlaneGeometry(1700, 2600), {
    textureWidth: small ? 384 : 768, textureHeight: small ? 384 : 768, waterNormals: ripples(small ? 128 : 256), sunDirection: sun, sunColor: "#000000", waterColor: "#071210", distortionScale: 0.62, fog: true, alpha: 1,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, -520);
  const ripple = (water.material as ShaderMaterial).uniforms;
  ripple.size.value = 11;

  if (small) {
    // Phones redraw the reflection every other frame. The ripples hide the difference.
    const mirror = water.onBeforeRender;
    let odd = false;
    water.onBeforeRender = (...args) => { odd = !odd; if (odd) mirror.apply(water, args); };
  }

  stillAir();
  const shore = ghats(sprite), tower = town(sprite), works = plant(sprite), wall = dam(sprite), sea = coast(sprite), land = hills();
  const lamps = floating(sprite, small ? 170 : 380), flock = birds(small ? 24 : 46), boat = ownBoat(sprite);
  root.add(shore, tower, works, wall, sea.root, land, lamps, flock.flock, water, boat.root);

  let arch: ReturnType<typeof gate> | null = null, archTall: boolean | null = null;
  function raise(tall: boolean) {
    if (tall === archTall) return;
    if (arch) { root.remove(arch.root); throwAway(arch.root); }
    arch = gate(name, tall, sprite);
    archTall = tall;
    arch.root.position.set(riverX(-15), 0, -15);
    root.add(arch.root);
  }

  // Bright lights bleed a little, as they do through a lens. Phones skip this.
  let composer: EffectComposer | null = null, bloom: UnrealBloomPass | null = null;
  if (!small) {
    composer = new EffectComposer(renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 2 }));
    bloom = new UnrealBloomPass(new Vector2(4, 4), 0.42, 0.72, 0.82);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  let width = 1, height = 1;
  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(width, height);
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 66 : aspect < 1.25 ? 58 : 52;
    // On tall screens the words sit below, so the scene moves up to make room for them.
    if (aspect < 1.15) camera.setViewOffset(width, height, 0, height * (aspect < 0.8 ? 0.2 : 0.15), width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    shared.uScale.value = (height * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    raise(aspect < 1);
  }

  let target = 0, now = 0, asleep = false, raf = 0, last = 0, time = 0, gone = false, since = 0;
  const point = new Vector2(), gaze = new Vector2();
  const onPointer = (e: PointerEvent) => { if (e.pointerType === "mouse") point.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const cNight = new Color("#101a18"), cGlow = new Color("#4d3a2e"), cMorning = new Color("#cf7f4c"), mixed = new Color(), slow = { n: 0, t: 0 };
  function pose(dt: number) {
    now += (target - now) * (1 - Math.exp(-dt * 3.2));
    if (Math.abs(target - now) < 0.00002) now = target;
    const r = route(now), dawn = r.dawn;
    // A slow glide in when the page opens.
    const arrive = Math.pow(1 - Math.min(1, since / 5.5), 3) * 9;
    const z = r.z + arrive, turn = riverTurn(z);
    shared.uTime.value = time;
    shared.uDawn.value = dawn;
    mixed.copy(cNight).lerp(cGlow, Math.min(1, dawn * 1.15)).lerp(cMorning, Math.max(0, (dawn - 0.55) / 0.45) * 0.85);
    fog.copy(mixed);
    haze.density = shared.uFogDensity.value = 0.0048 - 0.0022 * Math.min(1, dawn * 1.5);
    renderer.toneMappingExposure = 1.16 - 0.3 * dawn;
    sun.set(-0.13, -0.075 + 0.17 * dawn, -1).normalize();
    (ripple.sunDirection.value as Vector3).copy(sun);
    (ripple.sunColor.value as Color).set("#ff8f42").multiplyScalar(Math.max(0, dawn - 0.35) * 0.9);
    (ripple.waterColor.value as Color).set("#071210").lerp(mixed, 0.22 * dawn);
    ripple.time.value = time * 0.55;
    air.intensity = 0.55 + dawn * 1.9;
    air.color.set("#6f8a86").lerp(mixed, dawn * 0.75);
    beam.intensity = Math.max(0, dawn - 0.25) * 2.6;
    beam.position.set(sun.x * 200, 34, z - 200);
    beam.target.position.set(0, 0, z);

    const x = riverX(z), bob = Math.sin(time * 0.9) * 0.045 + Math.sin(time * 1.47 + 1) * 0.022;
    boat.root.position.set(x, bob - 0.04, z);
    boat.root.rotation.set(Math.sin(time * 0.72) * 0.011, turn, Math.sin(time * 0.61 + 2) * 0.02);
    boat.sway(time, dawn);
    gaze.lerp(point, 1 - Math.exp(-dt * 2.4));
    camera.position.set(0.05, 2.32, 1.55).applyEuler(boat.root.rotation).add(boat.root.position);
    camera.rotation.set(r.tilt - gaze.y * 0.045 + Math.sin(time * 0.72) * 0.006, turn + r.look - gaze.x * 0.12, Math.sin(time * 0.61 + 2) * 0.009, "YXZ");
    sky.position.copy(camera.position);
    arch!.on(Math.min(1, since / 2.6));
    sea.turn(time);
    flock.fly(time, dawn);
    breathe(time);
    // Only what is near is drawn. Everything past the bend is hidden by haze anyway.
    shore.visible = z > -330; arch!.root.visible = z > -40; lamps.visible = z > -360;
    tower.visible = z > -470 && z < -40; works.visible = z > -640 && z < -170; wall.visible = z < -330 && z > -790; sea.root.visible = z < -560;
  }
  function tick(t: number) {
    raf = 0;
    if (asleep || gone || document.hidden) { last = 0; return; }
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    if (last && since > 1.5 && slow.n < 80) {
      slow.t += t - last;
      // A slower computer gets fewer pixels, then loses the lens glow.
      if (++slow.n === 40 && slow.t / 40 > 26) { ratio = Math.min(ratio, 1); resize(); }
      if (slow.n === 80 && slow.t / 80 > 30) { composer = null; ratio = Math.min(ratio, 0.85); resize(); }
    }
    last = t;
    time += dt;
    since += dt;
    pose(dt);
    if (composer) composer.render(dt);
    else renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && !asleep && !gone && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };

  const size = new ResizeObserver(resize);
  document.addEventListener("visibilitychange", wake);
  resize();
  size.observe(canvas);
  // Draw every place once before the page shows, so none of them causes a stutter when the boat first reaches it.
  pose(0.016);
  const culled: Object3D[] = [];
  scene.traverse((o) => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
  for (const part of root.children) part.visible = true;
  if (composer) composer.render(); else renderer.render(scene, camera);
  for (const o of culled) o.frustumCulled = true;
  pose(0.016);
  since = 0;
  onReady();
  wake();
  if (import.meta.env.DEV) (window as unknown as { river: unknown }).river = { renderer, scene, camera, jump: (p: number) => { target = now = p; since = 9; }, shot: () => { pose(0.001); if (composer) composer.render(0.001); else renderer.render(scene, camera); return canvas.toDataURL("image/jpeg", 0.95); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ratio, bloom: !!composer, ms: slow.n ? slow.t / slow.n : 0 }) };

  return {
    go(p) { target = Math.max(0, Math.min(1, p)); },
    rest(v) { asleep = v; wake(); },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
      throwAway(root);
      sky.geometry.dispose();
      composer?.dispose();
      bloom?.dispose();
      stillAir();
      renderer.dispose();
    },
  };
}
