attribute vec4 aRandom, aTraits;
uniform vec3 uSunAxis, uFieldAxis, uViewAxis;
uniform float uTime, uOpacity, uImpact, uSunDistance, uSunRadius, uEruptionTime, uPixelScale;
varying vec4 vColor;
void main() {
  vec3 Y = cross(uViewAxis, uSunAxis);
  float v = 0.6,
    cam = uSunDistance + 2.0,
    x,
    al;
  if (aTraits.y > 0.5) {
    float t = fract(uTime * v / cam * 0.7 + aTraits.x);
    x = uSunDistance - t * cam;
    al = 0.62;
  } else {
    float t = uEruptionTime - pow(aTraits.x, 1.4) * 2.8 - aRandom.x * 0.12;
    x = uSunDistance - max(t, 0.0) * v * (0.92 + 0.16 * aTraits.w);
    al = step(0.0, t) * step(0.0, uEruptionTime);
  }
  float ab = smoothstep(uSunDistance, NOSE_DISTANCE * 0.9, x),
    bb = aRandom.x * mix(uSunRadius, aTraits.y > 0.5 ? 1.5 : 1.15, ab),
    z = (NOSE_DISTANCE - 0.03 - 0.07 * uImpact - x) * 7.0,
    sp = (z > 20.0 ? z : log(1.0 + exp(z))) / 7.0;
  float o = aRandom.y + sin(x * 2.1 + uTime * 0.35 + aRandom.z * 6.0) * 0.14;
  /* fios de plasma, em vez de uma nuvem lisa */
  o += 0.3 * sin(o * 5.0 + floor(aRandom.z * 3.0));
  float ro = sqrt(bb * bb + SHIELD_CURVATURE * sp * (1.0 + 0.1 * aRandom.w));
  vec3 q = uSunAxis * x + (cos(o) * Y + sin(o) * uViewAxis) * ro;
  float po = 0.0;
  if (aTraits.z > 0.5 && aTraits.y < 0.5) {
    po = smoothstep(NOSE_DISTANCE + 0.1, 0.35, x);
    float g = cos(o) > 0.0 ? 1.0 : -1.0;
    vec3 ex = normalize(
      uFieldAxis * g * 0.93 + uSunAxis * 0.16 + uViewAxis * (aRandom.z - 0.5) * 0.5
    );
    q = mix(q, ex * (1.02 + 0.55 * (1.0 - po)), po);
    al *= 1.0 - smoothstep(0.9, 1.0, po);
  }
  al *= smoothstep(uSunDistance + 0.02, uSunDistance - 0.12, x) * smoothstep(-1.75, -0.45, x);
  vec3 A = vec3(1.0, 0.86, 0.52),
    B = vec3(1.0, 0.46, 0.14),
    C = vec3(1.25, 0.38, 0.72),
    E = vec3(0.78, 0.62, 1.6);
  vec3 k = mix(A, B, smoothstep(uSunDistance, uSunDistance - 0.7, x));
  k = mix(k, C, smoothstep(NOSE_DISTANCE + 0.25, NOSE_DISTANCE - 0.25, x));
  k = mix(k, E, smoothstep(0.8, -0.8, x));
  k = mix(k, vec3(0.25, 1.0, 0.6), po);
  vColor = vec4(k, al * (0.35 + 0.65 * aRandom.w) * uOpacity);
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
  gl_PointSize = (1.7 + 2.9 * pow(aRandom.w, 3.0) + (aTraits.y < 0.5 ? 0.8 : 0.0)) * uPixelScale;
}
