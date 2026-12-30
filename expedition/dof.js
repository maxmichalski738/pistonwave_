// A macro lens: defocus worked out from real depth against a tilted plane of focus, contact occlusion
// from the same depth, and a filmic finish. Replaces the old top-and-bottom blur for the miniature look.
import * as THREE from '/vendor/three.module.js';

export function macroLens(renderer) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 620;
  const full = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 });
  full.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const opts = { type: THREE.HalfFloatType, depthBuffer: false };
  const half = new THREE.WebGLRenderTarget(4, 4, opts), blur = new THREE.WebGLRenderTarget(4, 4, opts);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), stage = new THREE.Scene(); stage.add(quad);
  const U = { map: { value: null }, depth: { value: full.depthTexture }, soft: { value: blur.texture }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, texel: { value: new THREE.Vector2() }, focus: { value: new THREE.Vector3() }, normal: { value: new THREE.Vector3(0, 0, 1) }, aperture: { value: 1 }, range: { value: 2 }, maxR: { value: 16 }, tiltAmt: { value: 1 }, exposure: { value: 1 }, ao: { value: 1 } };
  const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const COMMON = `uniform sampler2D map, depth; uniform mat4 inv, proj; uniform vec3 focus, normal; uniform float aperture, range, maxR, tiltAmt; varying vec2 vUv;
    vec3 viewAt(vec2 uv){ float d = texture2D(depth, uv).x; vec4 p = inv * vec4(uv*2.0-1.0, d*2.0-1.0, 1.0); return p.xyz / p.w; }
    // circle of confusion, in pixels of a 960-high picture
    float coc(vec3 p){ float off = dot(p - focus, normal); float deep = max(abs(off) - range, 0.0) * aperture * 16.0 / max(-p.z, 1.0);
      vec4 a = proj * vec4(p, 1.0), b = proj * vec4(focus, 1.0); float dy = (a.y/a.w - b.y/b.w) * 0.5;       // how far up or down the frame from the model
      float band = smoothstep(0.14, 0.56, abs(dy)) * maxR * tiltAmt * 0.85;
      return clamp(max(deep, band), 0.0, maxR); }`;
  const material = (frag) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: vert, fragmentShader: COMMON + frag, depthTest: false, depthWrite: false });
  // half size: colour with ambient occlusion baked in, blur size in alpha
  const prep = material(`uniform vec2 texel; uniform float ao;
    void main(){
      vec3 c = texture2D(map, vUv).rgb; vec3 p = viewAt(vUv);
      vec3 cr = cross(dFdx(p), dFdy(p)); vec3 n = cr / max(length(cr), 1e-6);
      float occ = 0.0, ang = fract(52.98*fract(dot(gl_FragCoord.xy, vec2(0.0671,0.0058))))*6.283;
      for (int i = 0; i < 14; i++) {
        float k = (float(i)+0.5)/14.0, a = ang + float(i)*2.3999;
        vec3 q = p + vec3(cos(a), sin(a), 0.0) * (k*0.55);
        vec4 s = proj * vec4(q, 1.0); vec3 hit = viewAt(s.xy/s.w*0.5+0.5);
        vec3 v = hit - p; float d2 = dot(v,v);
        occ += max(dot(n, v) - 0.03 - 0.12 * sqrt(d2), 0.0) / (d2 + 0.04) * smoothstep(1.2, 0.5, sqrt(d2)) * 0.3;
      }
      c = max(c, vec3(0.0));            // one bad pixel must never spread through the blur
      c = min(c, vec3(40.0));
      c *= mix(1.0, clamp(1.0 - occ/14.0*4.2, 0.25, 1.0), ao);
      gl_FragColor = vec4(c, coc(p));
    }`);
  // gather on a golden spiral; a sharp thing never smears into the soft thing behind it
  const gather = material(`uniform vec2 texel;
    void main(){
      vec4 centre = texture2D(map, vUv); float mine = centre.a, dist = -viewAt(vUv).z;
      vec3 sum = centre.rgb; float total = 1.0, spread = mine;
      float r = 0.7, a = 0.0;
      for (int i = 0; i < ${small ? 48 : 96}; i++) {
        a += 2.3999632; r = maxR * sqrt((float(i)+0.5)/float(${small ? 48 : 96}));
        vec2 uv = vUv + vec2(cos(a), sin(a)) * texel * r;
        vec4 s = texture2D(map, uv); float sd = -viewAt(uv).z;
        float size = sd > dist + 0.3 ? min(s.a, mine) : s.a;
        float w = smoothstep(r - 1.2, r + 1.2, size);
        vec3 col = s.rgb * (1.0 + max(dot(s.rgb, vec3(0.3,0.6,0.1)) - 1.1, 0.0) * 0.6);
        sum += mix(sum/total, col, w); total += 1.0;
        if (sd < dist - 0.3) spread = max(spread, s.a * w);
      }
      gl_FragColor = vec4(sum/total, spread);
    }`);
  const finish = material(`uniform sampler2D soft; uniform vec2 texel; uniform float exposure, ao;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
    void main(){
      vec3 sharp = texture2D(map, vUv).rgb; vec3 p = viewAt(vUv); float mine = coc(p);
      vec4 s = texture2D(soft, vUv); vec4 h = texture2D(blur, vUv);
      float k = smoothstep(0.35, 2.0, max(mine, s.a));
      vec3 c = mix(sharp * h.rgb, s.rgb, k);
      c = aces(c * exposure);
      float l = dot(c, vec3(0.2126,0.7152,0.0722));
      c = mix(vec3(l), c, 1.11);                                   // painted-model colour: clean and a touch bright
      c = max(c, vec3(0.0));
      c = pow(max(c, vec3(0.0)), vec3(1.0/2.2));
      c = clamp(mix(c, c*c*(3.0-2.0*c), 0.22), 0.0, 1.0);
      c *= 1.0 - 0.14 * pow(length((vUv-0.5)*vec2(1.0,0.85))*1.3, 3.0);
      c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;
      gl_FragColor = vec4(c, 1.0);
    }`);
  finish.fragmentShader = 'uniform sampler2D blur;\n' + finish.fragmentShader;
  // the occlusion factor for full-resolution pixels
  const occl = material(prep.fragmentShader.slice(prep.fragmentShader.indexOf('uniform vec2 texel; uniform float ao;')).replace('vec3 c = texture2D(map, vUv).rgb;', 'vec3 c = vec3(1.0);'));
  const ambient = new THREE.WebGLRenderTarget(4, 4, opts); finish.uniforms = { ...U, blur: { value: ambient.texture } };
  const size = new THREE.Vector2(), draw = (mat, to) => { quad.material = mat; renderer.setRenderTarget(to); renderer.render(stage, cam); };
  return function render(scene, camera, { focus, tilt = .35, aperture = 1, range = 1.6, exposure = 1, sharp = false }) {
    renderer.getDrawingBufferSize(size);
    const w = size.x, h = size.y, hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    if (full.width !== w || full.height !== h) { full.setSize(w, h); half.setSize(hw, hh); blur.setSize(hw, hh); ambient.setSize(hw, hh); }
    renderer.setRenderTarget(full); renderer.render(scene, camera);
    U.inv.value.copy(camera.projectionMatrixInverse); U.proj.value.copy(camera.projectionMatrix);
    U.focus.value.copy(focus).applyMatrix4(camera.matrixWorldInverse); U.normal.value.set(0, Math.sin(tilt), Math.cos(tilt));
    const tall = Math.min(1, w / h);              // an upright phone shows far more foreground and sky: keep them readable
    U.aperture.value = window.__noDof || sharp ? 0 : aperture * (.25 + .75 * tall); U.range.value = range * (2 - tall); U.tiltAmt.value = window.__noDof || sharp ? 0 : .55 + .45 * tall; U.exposure.value = exposure;
    U.maxR.value = 17 * Math.min(hh, hw * 1.3) / 480;
    U.map.value = full.texture; draw(occl, ambient); draw(prep, half);
    U.map.value = half.texture; U.texel.value.set(1 / hw, 1 / hh); draw(gather, blur);
    U.map.value = full.texture; draw(finish, null);
  };
}
