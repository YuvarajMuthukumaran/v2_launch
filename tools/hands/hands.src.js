/* Tulasi Healthcare: the logo's cupped hands, built in 3D with three.js.
   Each [data-hands] element gets one canvas. main.js drives el.__h.rise from 0 to 1; with reduced motion the hands rest cupped and still.
   Loading is kept off the critical path: main.js fetches this file only after the page has loaded and only on devices with a
   graphics chip (others keep the flat SVG hands), shaders compile in the background where the browser allows it, and the
   footer scene is only built when it comes near the screen.
   Each element fires 'hands:ready' once its first frame can show (or once it has settled on the SVG). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, Vector2, ExtrudeGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, PointLight,
  PMREMGenerator, PlaneGeometry, SphereGeometry, BackSide, Color, SRGBColorSpace,
  ACESFilmicToneMapping,
} from 'three';

const PTS = [-0.1742,0.0000,-0.1805,0.0100,-0.1828,0.0228,-0.1824,0.0378,-0.1807,0.0540,-0.1788,0.0709,-0.1781,0.0875,-0.1783,0.1096,-0.1781,0.1337,-0.1777,0.1588,-0.1774,0.1836,-0.1774,0.2071,-0.1781,0.2281,-0.1788,0.2415,-0.1794,0.2543,-0.1801,0.2663,-0.1813,0.2777,-0.1832,0.2884,-0.1859,0.2984,-0.1888,0.3059,-0.1921,0.3127,-0.1958,0.3191,-0.1999,0.3252,-0.2044,0.3313,-0.2094,0.3375,-0.2159,0.3449,-0.2231,0.3522,-0.2309,0.3594,-0.2391,0.3665,-0.2476,0.3735,-0.2562,0.3805,-0.2660,0.3879,-0.2764,0.3952,-0.2870,0.4023,-0.2978,0.4094,-0.3085,0.4164,-0.3187,0.4234,-0.3282,0.4300,-0.3377,0.4365,-0.3470,0.4430,-0.3562,0.4495,-0.3650,0.4560,-0.3734,0.4625,-0.3806,0.4682,-0.3876,0.4737,-0.3943,0.4792,-0.4007,0.4850,-0.4068,0.4910,-0.4125,0.4977,-0.4179,0.5052,-0.4228,0.5133,-0.4273,0.5218,-0.4316,0.5306,-0.4357,0.5395,-0.4398,0.5484,-0.4441,0.5579,-0.4481,0.5677,-0.4520,0.5776,-0.4558,0.5876,-0.4596,0.5974,-0.4633,0.6070,-0.4667,0.6157,-0.4702,0.6241,-0.4735,0.6325,-0.4768,0.6408,-0.4799,0.6492,-0.4828,0.6578,-0.4856,0.6667,-0.4883,0.6757,-0.4909,0.6847,-0.4932,0.6938,-0.4952,0.7031,-0.4969,0.7125,-0.4981,0.7227,-0.4990,0.7331,-0.4995,0.7437,-0.4998,0.7543,-0.4999,0.7648,-0.5000,0.7750,-0.5000,0.7845,-0.4999,0.7941,-0.4996,0.8035,-0.4992,0.8127,-0.4988,0.8215,-0.4984,0.8297,-0.4982,0.8355,-0.4979,0.8410,-0.4977,0.8463,-0.4973,0.8514,-0.4968,0.8562,-0.4961,0.8609,-0.4954,0.8647,-0.4946,0.8685,-0.4937,0.8721,-0.4927,0.8755,-0.4914,0.8785,-0.4898,0.8812,-0.4883,0.8832,-0.4866,0.8851,-0.4848,0.8868,-0.4828,0.8882,-0.4809,0.8893,-0.4789,0.8898,-0.4771,0.8897,-0.4751,0.8888,-0.4731,0.8876,-0.4712,0.8864,-0.4694,0.8858,-0.4680,0.8859,-0.4665,0.8878,-0.4655,0.8912,-0.4650,0.8954,-0.4645,0.9002,-0.4641,0.9050,-0.4633,0.9094,-0.4622,0.9139,-0.4612,0.9186,-0.4601,0.9234,-0.4588,0.9280,-0.4573,0.9322,-0.4555,0.9359,-0.4538,0.9385,-0.4520,0.9410,-0.4500,0.9433,-0.4480,0.9453,-0.4459,0.9468,-0.4437,0.9477,-0.4419,0.9479,-0.4400,0.9478,-0.4380,0.9474,-0.4361,0.9467,-0.4343,0.9457,-0.4328,0.9445,-0.4313,0.9427,-0.4300,0.9403,-0.4289,0.9375,-0.4281,0.9345,-0.4273,0.9313,-0.4266,0.9281,-0.4258,0.9239,-0.4252,0.9194,-0.4247,0.9147,-0.4244,0.9098,-0.4243,0.9049,-0.4242,0.9000,-0.4243,0.8950,-0.4245,0.8899,-0.4249,0.8849,-0.4254,0.8797,-0.4260,0.8743,-0.4266,0.8688,-0.4274,0.8615,-0.4284,0.8538,-0.4295,0.8459,-0.4306,0.8378,-0.4317,0.8298,-0.4328,0.8219,-0.4338,0.8140,-0.4348,0.8060,-0.4358,0.7981,-0.4369,0.7902,-0.4379,0.7825,-0.4391,0.7750,-0.4401,0.7684,-0.4412,0.7618,-0.4422,0.7554,-0.4434,0.7491,-0.4447,0.7432,-0.4461,0.7375,-0.4475,0.7333,-0.4493,0.7293,-0.4511,0.7255,-0.4528,0.7217,-0.4541,0.7180,-0.4547,0.7141,-0.4546,0.7100,-0.4541,0.7059,-0.4531,0.7018,-0.4518,0.6976,-0.4502,0.6934,-0.4484,0.6891,-0.4457,0.6833,-0.4424,0.6774,-0.4387,0.6713,-0.4347,0.6652,-0.4306,0.6591,-0.4266,0.6531,-0.4224,0.6471,-0.4182,0.6412,-0.4138,0.6352,-0.4094,0.6293,-0.4050,0.6233,-0.4008,0.6172,-0.3965,0.6108,-0.3923,0.6044,-0.3881,0.5978,-0.3839,0.5913,-0.3798,0.5847,-0.3758,0.5781,-0.3719,0.5716,-0.3682,0.5650,-0.3645,0.5583,-0.3608,0.5517,-0.3570,0.5453,-0.3531,0.5391,-0.3494,0.5334,-0.3455,0.5277,-0.3416,0.5222,-0.3377,0.5169,-0.3337,0.5118,-0.3297,0.5070,-0.3261,0.5030,-0.3223,0.4991,-0.3185,0.4954,-0.3148,0.4919,-0.3112,0.4887,-0.3078,0.4859,-0.3056,0.4841,-0.3034,0.4823,-0.3013,0.4806,-0.2992,0.4792,-0.2972,0.4784,-0.2953,0.4781,-0.2935,0.4785,-0.2915,0.4794,-0.2896,0.4807,-0.2879,0.4823,-0.2867,0.4841,-0.2859,0.4859,-0.2861,0.4888,-0.2873,0.4922,-0.2893,0.4959,-0.2917,0.4998,-0.2944,0.5039,-0.2969,0.5078,-0.3000,0.5127,-0.3035,0.5178,-0.3072,0.5229,-0.3111,0.5282,-0.3150,0.5336,-0.3187,0.5391,-0.3227,0.5451,-0.3265,0.5512,-0.3304,0.5575,-0.3343,0.5638,-0.3382,0.5702,-0.3422,0.5766,-0.3463,0.5832,-0.3505,0.5900,-0.3546,0.5968,-0.3588,0.6037,-0.3630,0.6105,-0.3672,0.6172,-0.3714,0.6238,-0.3756,0.6305,-0.3798,0.6371,-0.3840,0.6436,-0.3881,0.6500,-0.3922,0.6562,-0.3958,0.6616,-0.3993,0.6670,-0.4029,0.6722,-0.4063,0.6773,-0.4095,0.6821,-0.4125,0.6867,-0.4147,0.6900,-0.4171,0.6931,-0.4193,0.6962,-0.4212,0.6991,-0.4226,0.7019,-0.4234,0.7047,-0.4236,0.7068,-0.4235,0.7090,-0.4231,0.7111,-0.4225,0.7131,-0.4215,0.7149,-0.4203,0.7164,-0.4183,0.7178,-0.4158,0.7190,-0.4128,0.7198,-0.4096,0.7203,-0.4063,0.7205,-0.4031,0.7203,-0.3990,0.7195,-0.3946,0.7180,-0.3901,0.7160,-0.3855,0.7135,-0.3810,0.7108,-0.3766,0.7078,-0.3713,0.7038,-0.3661,0.6991,-0.3610,0.6940,-0.3558,0.6885,-0.3506,0.6829,-0.3453,0.6773,-0.3392,0.6708,-0.3330,0.6639,-0.3268,0.6568,-0.3205,0.6496,-0.3142,0.6426,-0.3078,0.6359,-0.3017,0.6297,-0.2956,0.6236,-0.2895,0.6175,-0.2832,0.6118,-0.2769,0.6064,-0.2703,0.6016,-0.2641,0.5976,-0.2579,0.5940,-0.2516,0.5908,-0.2450,0.5879,-0.2383,0.5852,-0.2313,0.5828,-0.2230,0.5807,-0.2143,0.5792,-0.2053,0.5780,-0.1962,0.5768,-0.1871,0.5754,-0.1781,0.5734,-0.1689,0.5708,-0.1596,0.5679,-0.1503,0.5647,-0.1411,0.5612,-0.1321,0.5573,-0.1234,0.5531,-0.1151,0.5487,-0.1069,0.5440,-0.0988,0.5390,-0.0911,0.5336,-0.0836,0.5279,-0.0766,0.5219,-0.0699,0.5154,-0.0635,0.5084,-0.0574,0.5011,-0.0517,0.4936,-0.0464,0.4859,-0.0414,0.4781,-0.0370,0.4707,-0.0330,0.4631,-0.0293,0.4554,-0.0259,0.4475,-0.0229,0.4395,-0.0203,0.4313,-0.0181,0.4229,-0.0165,0.4148,-0.0152,0.4065,-0.0142,0.3977,-0.0133,0.3878,-0.0125,0.3766,-0.0112,0.3490,-0.0108,0.3153,-0.0108,0.2777,-0.0111,0.2387,-0.0115,0.2005,-0.0117,0.1656,-0.0114,0.1360,-0.0107,0.1047,-0.0100,0.0741,-0.0098,0.0464,-0.0105,0.0241,-0.0125,0.0094,-0.0131,0.0070,-0.0136,0.0051,-0.0142,0.0036,-0.0150,0.0023,-0.0162,0.0012,-0.0180,0.0000,-0.0336,-0.0048,-0.0606,-0.0091,-0.0935,-0.0119,-0.1270,-0.0120,-0.1557,-0.0084];
const TOP = .9498;
// Sizes in phone widths (dw): the canvas is CW x CH, the two hands together are UNIT wide,
// and their fingertips sit HI above the canvas centre. css/site.css .hands matches these.
const CW = 2.7, CH = 2.5; // UNIT and HI come per element from --hu and --hh
const root = document.documentElement;
const mq = q => window.matchMedia(q).matches;
const fine = mq('(hover: hover) and (pointer: fine)');
const lowEnd = root.classList.contains('lite');
const lite = lowEnd || !fine;
const reduce = mq('(prefers-reduced-motion: reduce)');

function handShape(mirror, step) {
  const pts = [];
  for (let i = 0; i < PTS.length; i += 2 * step) pts.push(new Vector2(mirror ? -PTS[i] : PTS[i], PTS[i + 1]));
  if (mirror) pts.reverse();
  return new Shape(pts);
}

function envFor(renderer) {
  // A small studio for reflections: a warm soft box top left, a lilac strip right, night all round
  const s = new Scene();
  s.add(new Mesh(new SphereGeometry(10, 24, 12), new MeshBasicMaterial({ color: 0x0b0630, side: BackSide })));
  const box = (c, w, h, x, y, z, i) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(0xf6c98e, 5, 3, -4, 5, 5, 2.2);
  box(0xc9bdfb, 2, 8, 6, 1, -1, 1.8);
  box(0x7b62e8, 8, 2, 0, -6, 2, .7);
  box(0xffffff, 3, 1.5, 2, 4, 6, 1.1);
  const pm = new PMREMGenerator(renderer);
  const tex = pm.fromScene(s, .04).texture;
  pm.dispose();
  return tex;
}

const ready = el => el.dispatchEvent(new Event('hands:ready'));
const flat = el => { el.classList.add('no-gl'); ready(el); };

async function mount(el) {
  let UNIT = 2.3, HI = .6;
  const canvas = document.createElement('canvas');
  canvas.className = 'hands-gl';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lowEnd, powerPreference: 'high-performance' });
  } catch (e) { flat(el); return; }
  el.appendChild(canvas);
  el.classList.add('has-gl');
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x000000, 0);
  let still = reduce, dprCap = lowEnd ? 1.25 : fine ? 1.75 : 2;

  const scene = new Scene();
  scene.environment = envFor(renderer);
  scene.environmentIntensity = .55;
  const cam = new PerspectiveCamera(30, CW / CH, .1, 20);
  cam.position.set(0, 0, (CH / UNIT) / (2 * Math.tan(15 * Math.PI / 180)));

  // Low-end phones get the standard material: the same colour and light, without the clearcoat and sheen layers,
  // which roughly halves the shader's work per pixel and its compile time
  const base = { color: 0x3a37c4, roughness: .38, metalness: .05, emissive: new Color(0x160c58), emissiveIntensity: .5, transparent: true, opacity: 0 };
  const mat = lowEnd
    ? new MeshStandardMaterial({ ...base, roughness: .32, emissiveIntensity: .6 })
    : new MeshPhysicalMaterial({ ...base, clearcoat: .9, clearcoatRoughness: .22, sheen: 1, sheenColor: new Color(0xc9bdfb), sheenRoughness: .45 });
  const geo = mirror => {
    const g = new ExtrudeGeometry(handShape(mirror, lite ? 2 : 1), {
      depth: .022, bevelEnabled: true, bevelThickness: .016, bevelSize: .0075, bevelSegments: lite ? 3 : 7, curveSegments: 4,
    });
    g.translate(0, 0, -.011);
    return g;
  };
  const rig = new Group();
  const L = new Group(), R = new Group();
  L.add(new Mesh(geo(false), mat));
  R.add(new Mesh(geo(true), mat));
  rig.add(L, R);
  scene.add(rig);

  // Brand light: a dawn key, lilac rims and a violet glow behind the palms
  scene.add(new HemisphereLight(0xc9bdfb, 0x0b0630, .55));
  const key = new DirectionalLight(0xffe0b8, 2.4); key.position.set(-1.4, 1.8, 2.2); scene.add(key);
  const fill = new DirectionalLight(0x8f7bf0, 1.1); fill.position.set(1.6, -.4, 1.6); scene.add(fill);
  const rimR = new DirectionalLight(0xc9bdfb, 3.2); rimR.position.set(2, 1, -1.6); scene.add(rimR);
  const rimL = new DirectionalLight(0xf6c98e, 2); rimL.position.set(-2, .6, -1.4); scene.add(rimL);
  const back = new PointLight(0xa995ff, 2.2, 3, 1.5); back.position.set(0, .05, -.35); scene.add(back);

  const st = el.__h || (el.__h = { rise: 1 });
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  if (fine && !reduce) {
    window.addEventListener('pointermove', e => {
      ptr.tx = e.clientX / window.innerWidth - .5;
      ptr.ty = e.clientY / window.innerHeight - .5;
    }, { passive: true });
  }

  let w = 0, h = 0;
  const size = () => {
    const cw = el.offsetWidth, ch = el.offsetHeight;
    if (!cw || !ch || (cw === w && ch === h)) return;
    w = cw; h = ch;
    const cs = getComputedStyle(el);
    UNIT = parseFloat(cs.getPropertyValue('--hu')) || 2.3;
    HI = parseFloat(cs.getPropertyValue('--hh')) || .6;
    cam.position.z = (CH / UNIT) / (2 * Math.tan(15 * Math.PI / 180));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  size();

  let visible = true;
  const t0 = performance.now();
  let raf = 0, last = 0, prev = 0, slow = 16, n = 0;
  const shown = () => {
    let n = el, o = 1;
    while (n && n !== document.body) { const s = n.style.opacity; if (s !== '') o *= +s; n = n.parentElement; }
    return o > .01;
  };
  let lastKey = '';
  const draw = (t, r) => {
    const br = still ? 0 : Math.sin(t * .9);
    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
    if (still) {
      const k = `${r.toFixed(3)} ${ptr.x.toFixed(3)} ${ptr.y.toFixed(3)} ${w}x${h}`;
      if (k === lastKey) return;
      lastKey = k;
    }
    // Open and low at rise 0; cupped and lifted at rise 1, then a slow breath
    const close = -.55 + r * (.95 + br * .035);
    const spread = (1 - r) * .32 - br * .012;
    L.rotation.set(0, close, spread);
    R.rotation.set(0, -close, -spread);
    rig.position.y = (HI / UNIT - TOP) - (1 - r) * .34 + br * .006;
    rig.rotation.set(-.22 + ptr.y * .18, ptr.x * .42, 0);
    mat.opacity = Math.min(1, r * 1.6);
    back.intensity = 1.2 + r * 1.4 + br * .25;
    renderer.render(scene, cam);
  };
  const frame = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
    if (lite && now - last < 31) return;
    last = now;
    if (!shown()) return;
    size();
    // If frames run long, lower the resolution, then fall back to drawing only on change
    if (!still && prev) {
      slow = slow * .92 + (now - prev) * .08;
      if (++n > 50 && slow > (lite ? 46 : 30)) {
        n = 0; slow = 16;
        if (dprCap > 1) { dprCap = Math.max(1, dprCap - .5); w = 0; size(); } else still = true;
      }
    }
    prev = now;
    draw((now - t0) / 1000, Math.min(Math.max(st.rise, 0), 1));
  };
  // Compile the shaders before the first frame; with KHR_parallel_shader_compile this happens off the main thread
  try {
    if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, cam);
    else renderer.compile(scene, cam);
  } catch (e) { /* the first render compiles instead */ }
  const loop = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { size(); loop(); }).observe(el);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; loop(); }, { rootMargin: '10% 0px' }).observe(el);
  document.addEventListener('visibilitychange', loop);
  draw((performance.now() - t0) / 1000, Math.min(Math.max(st.rise, 0), 1));
  requestAnimationFrame(() => { el.classList.add('gl-on'); ready(el); });
  loop();
}

const idle = cb => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 250));
// main.js adds this module only after the page has loaded, and only where there is a graphics chip.
// The hero scene starts now; any other scene once it is within a screen and a half of view.
Array.from(document.querySelectorAll('[data-hands]')).forEach((el, i) => {
  if (i === 0) { mount(el); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    idle(() => mount(el));
  }, { rootMargin: '150% 0px' });
  io.observe(el);
});
