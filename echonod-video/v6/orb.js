// 앱(demo-app)의 에코 볼 셰이더를 그대로 옮겨 온 것
export const ORB_FS = `  varying vec2 vUv; uniform float uOp; uniform float uT, uSeed, uBg, uWash, uBiteOn;
  uniform mat3 uRot;                       // world-from-view: the sphere's current, wandering orientation
  uniform vec3 uC[4];
  uniform vec3 uY; uniform float uYw;     // an extra yellow, only a little of it
  uniform vec4 uBite[3];
  // --- 3D simplex noise (Ashima Arts / Ian McEwan, MIT) ---
  vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857; vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z); vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0; vec4 s1 = floor(b1) * 2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  float biteMask(vec3 p) {
    if (uBiteOn < 0.5) return 1.0;
    float m = 1.0;
    for (int i = 0; i < 3; i++) m = min(m, smoothstep(-0.12, 0.3, distance(p, uBite[i].xyz) - uBite[i].w));
    return m;
  }
  // the fluid: big soft colour bands, warped twice so they curl and fold like gas or liquid, drifting on their own
  vec3 fluid(vec3 n, float viewY, float t) {
    vec3 w = n * 0.8 + vec3(uSeed, uSeed * 1.7, t * 0.7);
    vec3 o1 = vec3(snoise(w), snoise(w + vec3(5.2, 1.3, 2.8)), snoise(w + vec3(1.7, 9.2, 4.1)));
    vec3 w2 = n * 1.5 + 0.9 * o1 + vec3(-t * 0.45, t * 0.35, uSeed * 0.5);
    vec3 o2 = vec3(snoise(w2 + 3.1), snoise(w2 + vec3(8.3, 2.2, 6.1)), snoise(w2 + vec3(4.4, 7.7, 1.9)));
    vec3 q = normalize(n + 0.5 * o1 + 0.28 * o2);
    float k1 = exp(2.6 * dot(q, normalize(vec3(-0.8, -0.5, 0.3))));
    float k2 = exp(2.6 * dot(q, normalize(vec3(0.7, -0.6, 0.4))));
    float k3 = exp(2.6 * dot(q, normalize(vec3(0.6, 0.3, -0.8))));
    float k4 = exp(2.6 * dot(q, normalize(vec3(-0.4, 0.2, -0.9))));
    float k5 = uYw * exp(2.6 * dot(q, normalize(vec3(0.3, -0.85, -0.45))));
    float kw = uWash * exp(4.6 * (viewY - 0.05 + 0.12 * o2.x));
    return (k1 * uC[0] + k2 * uC[1] + k3 * uC[2] + k4 * uC[3] + k5 * uY + kw * vec3(1.0, 0.98, 1.0)) / (k1 + k2 + k3 + k4 + k5 + kw);
  }
  void main() {
    vec2 p = (vUv - 0.5) * 3.2;
    float d = length(p);
    if (d > 1.6) { gl_FragColor = uBg > 0.5 ? vec4(vec3(0.984, 0.980, 0.976), 1.0) : vec4(0.0); return; }
    float t = uT * 0.18, ang = atan(p.y, p.x);
    vec2 ac = vec2(cos(ang), sin(ang));
    float rr = 1.0 + 0.035 * snoise(vec3(ac * 1.2 + uSeed, t * 1.4));
    float soft = 0.04 + 0.12 * smoothstep(-0.35, 0.6, snoise(vec3(ac * 0.9 + 3.0 + uSeed, t * 1.1)));
    float body = 1.0 - smoothstep(rr - soft, rr + soft * 0.5, d);
    float q = clamp(d / rr, 0.0, 1.0), z = sqrt(max(0.0, 1.0 - q * q));
    vec2 pp = p / rr;
    vec3 nf = uRot * vec3(pp, z), nb = uRot * vec3(pp, -z);       // front skin and the far side, as the sphere rolls
    vec3 back = mix(fluid(nb, pp.y, t + 3.7), vec3(1.0), 0.3 + 0.3 * (1.0 - biteMask(nb * 0.95)));
    float sheet = 0.62 + 0.38 * smoothstep(-0.2, 0.35, snoise(nf * 0.9 + vec3(t * 1.3, uSeed, -t)));
    float fa = sheet * mix(0.5, 1.0, biteMask(nf * 0.95));
    vec3 col = mix(back, fluid(nf, pp.y, t), fa);
    // the clear shell: a pale rim where the glass is seen edge-on, and one soft highlight
    float fr = pow(1.0 - z, 2.5);
    col = mix(col, vec3(1.0), fr * 0.45);
    vec3 nv = normalize(vec3(pp, z));
    col += vec3(1.0) * pow(max(dot(nv, normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 40.0) * 0.45;
    col = min(col, vec3(1.0));
    if (uBg > 0.5) {
      float halo = exp(-pow(max(d - rr, 0.0) / 0.2, 2.0)) * 0.22;
      vec3 bg = mix(vec3(0.984, 0.980, 0.976), vec3(0.9, 0.8, 1.0), halo);
      gl_FragColor = vec4(mix(bg, col, body), 1.0);
    } else {
      gl_FragColor = vec4(col, body * uOp);
    }
  }`;
export const orbTumble = (seed, speed) => {
  const M = [1, 0, 0, 0, 1, 0, 0, 0, 1], st = { M, t: seed * 13.7 };
  const mul = (A, B) => { const C = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) C[c * 3 + r] = A[r] * B[c * 3] + A[3 + r] * B[c * 3 + 1] + A[6 + r] * B[c * 3 + 2]; return C; };
  st.set = A => { for (let i = 0; i < 9; i++) M[i] = A[i]; };
  st.step = dt => {
    st.t += dt; const t = st.t, s = seed;
    let ax = [Math.sin(t * .23 + s) + .5 * Math.sin(t * .61 + 2 * s), Math.sin(t * .31 + 2 * s + 1) + .5 * Math.sin(t * .47 + s), .6 * Math.sin(t * .17 + 3 * s + 2) + .4 * Math.sin(t * .53)];
    const m = Math.hypot(...ax) || 1; ax = ax.map(v => v / m);
    const a = speed * (0.7 + 0.45 * Math.sin(t * .4 + s)) * dt, c = Math.cos(a), sn = Math.sin(a), k = 1 - c, [x, y, z] = ax;
    const R = [c + x * x * k, y * x * k + z * sn, z * x * k - y * sn, x * y * k - z * sn, c + y * y * k, z * y * k + x * sn, x * z * k + y * sn, y * z * k - x * sn, c + z * z * k];
    const N = mul(M, R);
    // keep it a clean rotation
    let u = [N[0], N[1], N[2]], v = [N[3], N[4], N[5]];
    const nu = Math.hypot(...u); u = u.map(e => e / nu);
    const dv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; v = v.map((e, i) => e - dv * u[i]); const nv = Math.hypot(...v); v = v.map(e => e / nv);
    const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    st.set([...u, ...v, ...w]);
  };
  return st;
};
