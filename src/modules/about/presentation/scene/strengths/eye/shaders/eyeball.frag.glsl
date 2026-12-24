varying vec2 vPosition;
void main() {
  float d = length(vPosition - uGaze),
    R = 0.43;
  float in0 = insideEye(vPosition);
  vec3 c = mix(
    vec3(0.1, 0.2, 0.44),
    vec3(0.01, 0.022, 0.075),
    smoothstep(0.1, 1.05, length(vPosition * vec2(0.95, 1.5)))
  );
  c *= 0.75 + 0.25 * valueNoise(vPosition * 9.0);
  c = mix(c, vec3(0.006, 0.018, 0.055), smoothstep(R + 0.05, R - 0.02, d));
  float a = atan(vPosition.y - uGaze.y, vPosition.x - uGaze.x);
  float fi =
    valueNoise(vec2(a * 16.0, d * 5.0 - uTime * 0.1)) * 0.6 +
    valueNoise(vec2(a * 41.0, d * 9.0)) * 0.4;
  vec3 ir = mix(
    vec3(1.0, 0.6, 0.24),
    vec3(0.12, 0.66, 1.0),
    smoothstep(uPupil + 0.01, uPupil + 0.13, d)
  );
  ir = mix(ir, vec3(0.1, 0.2, 0.85), smoothstep(0.27, 0.43, d));
  c += ir * pow(fi, 1.7) * 1.05 * smoothstep(uPupil, uPupil + 0.03, d) * smoothstep(R, R - 0.05, d);
  c += vec3(0.25, 0.66, 1.0) * exp(-pow((d - R) / 0.016, 2.0)) * 0.8;
  c = mix(c, vec3(0.0, 0.004, 0.014), smoothstep(uPupil + 0.012, uPupil - 0.006, d));
  vec2 q = (vPosition - uGaze) / uPupil;
  c +=
    smoothstep(uPupil, uPupil - 0.03, d) *
    vec3(0.2, 0.62, 1.0) *
    (step(0.9, fract(q.x * 3.0)) + step(0.9, fract(q.y * 3.0 + uTime * 0.25))) *
    0.2;
  vec2 b = vPosition - uGaze * 0.6 - vec2(-0.13, 0.17);
  c +=
    vec3(1.0) *
    (exp(-dot(b * vec2(1.0, 1.5), b * vec2(1.0, 1.5)) * 330.0) * 1.1 +
      exp(-dot(b + vec2(-0.25, 0.33), b + vec2(-0.25, 0.33)) * 900.0) * 0.5);
  float som = smoothstep(0.0, 0.26, eyelid(vPosition.x, 1.0) - vPosition.y);
  c *= 0.35 + 0.65 * som;
  float v = vPosition.x - uScan;
  c +=
    vec3(0.35, 0.85, 1.0) *
    (exp(-v * v * 2600.0) * 0.38 + exp(-max(-v, 0.0) * 9.0) * step(v, 0.0) * 0.08);
  float o = in0 * smoothstep(0.25, 0.8, uFormation);
  gl_FragColor = vec4(c, o * 0.95);
}
