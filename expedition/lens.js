// The "miniature" camera: a tilt-shift lens. Sharp in a band around the car, soft above and below,
// with the colour and contrast pushed the way a photo of a model looks.
import * as THREE from '/vendor/three.module.js';
export function tiltShift(renderer) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 620;
  const make = samples => new THREE.WebGLRenderTarget(4, 4, { samples, type: THREE.HalfFloatType });
  const a = make(small || (window.devicePixelRatio || 1) > 1 ? 2 : 4), b = make(0), size = new THREE.Vector2();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), stage = new THREE.Scene(); stage.add(quad);
  const uniforms = { map: { value: null }, step: { value: new THREE.Vector2() }, focus: { value: .5 }, band: { value: .14 }, strength: { value: 1 }, grade: { value: 0 }, exposure: { value: 1 }, night: { value: 0 }, speed: { value: 0 }, centre: { value: new THREE.Vector2(.5, .5) }, tint: { value: new THREE.Vector3(1, 1, 1) }, lift: { value: new THREE.Vector3() }, sat: { value: 1.1 }, toy: { value: window.__toy ? 1 : 0 } };
  quad.material = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 step; uniform float focus, band, strength, grade, exposure, night, speed, sat; uniform vec2 centre; uniform vec3 tint, lift; uniform float toy; varying vec2 vUv;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
      void main(){
        float k = smoothstep(band, band + mix(0.34, 0.24, toy), abs(vUv.y - focus)) * strength;
        vec3 sum = vec3(0.0); float total = 0.0;
        for (int i = -6; i <= 6; i++) { float w = exp(-float(i*i) / 18.0); sum += texture2D(map, vUv + step * float(i) * k).rgb * w; total += w; }
        vec3 c = sum / total;
        if (grade > 0.5 && speed > 0.05) {                  // the world streaks outwards from the car; the car stays sharp
          vec2 away = vUv - centre; float r = length(away * vec2(1.0, 1.4));
          float amt = speed * 0.055 * smoothstep(0.13, 0.5, r);
          vec3 m = c; for (int i = 1; i < 8; i++) m += texture2D(map, vUv - away * amt * float(i) / 7.0).rgb;
          c = m / 8.0;
        }
        if (grade > 0.5) {
          c = aces(c * exposure * mix(vec3(1.0), vec3(0.34, 0.45, 0.82), night));
          c = pow(c, vec3(1.0 / 2.2));
          float l = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(vec3(l), c, sat);
          c = c * tint + lift * (1.0 - l);                  // each world graded like its own film
          c = mix(c, c*c*(3.0-2.0*c), 0.22);
          if (toy > 0.5) {                                    // painted-plastic colour and hard studio contrast
            float t = dot(c, vec3(0.299, 0.587, 0.114)); c = clamp(mix(vec3(t), c, 1.32) * 1.06, 0.0, 1.0); c = mix(c, c*c*(3.0-2.0*c), 0.35);
          }
          c *= 1.0 - 0.28 * pow(length((vUv - 0.5) * vec2(1.0, 0.9)) * 1.25, 3.0);
        }
        gl_FragColor = vec4(c, 1.0);
      }` });
  return function render(scene, camera, { focus, band, exposure, night = 0, speed = 0, centre = [.5, .5], tint = [1, 1, 1], lift = [0, 0, 0], sat = 1.1 }) {
    uniforms.speed.value = speed; uniforms.centre.value.set(centre[0], centre[1]); uniforms.tint.value.set(...tint); uniforms.lift.value.set(...lift); uniforms.sat.value = sat;
    renderer.getDrawingBufferSize(size);
    if (a.width !== size.x || a.height !== size.y) { a.setSize(size.x, size.y); b.setSize(size.x, size.y); }
    renderer.setRenderTarget(a); renderer.render(scene, camera);
    const px = size.y / 520;
    Object.assign(uniforms.focus, { value: focus }); uniforms.band.value = band; uniforms.exposure.value = exposure; uniforms.night.value = night;
    uniforms.map.value = a.texture; uniforms.step.value.set(px / size.x * 1.5, 0); uniforms.grade.value = 0;
    renderer.setRenderTarget(b); renderer.render(stage, quadCam);
    uniforms.map.value = b.texture; uniforms.step.value.set(0, px / size.y * 1.5); uniforms.grade.value = 1;
    if (uniforms.toy.value) {                         // a second, wider blur so the soft parts look like a real shallow lens
      uniforms.grade.value = 0; renderer.setRenderTarget(a); uniforms.map.value = b.texture; uniforms.step.value.set(px / size.x * 2.6, 0); renderer.render(stage, quadCam);
      renderer.setRenderTarget(b); uniforms.map.value = a.texture; uniforms.step.value.set(0, px / size.y * 2.6); renderer.render(stage, quadCam);
      uniforms.map.value = b.texture; uniforms.step.value.set(0, px / size.y * .9); uniforms.grade.value = 1;
    }
    renderer.setRenderTarget(null); renderer.render(stage, quadCam);
  };
}
