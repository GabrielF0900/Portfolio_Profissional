uniform float uCaptureSeconds;
/* x: distancia inicial, y: angulo inicial, z: altura inicial, w: voltas ate cair */
vec3 getInfallPoint(vec4 orbit, float seconds, float outward, float lift) {
  float start = pow(orbit.x, 1.5);
  float r = pow(max(start * (1.0 - seconds / uCaptureSeconds), 0.0), 2.0 / 3.0);
  float angle = orbit.y + orbit.w * log(orbit.x / max(r, 0.2));
  float share = r / orbit.x;
  r += outward * share;
  float height = orbit.z * pow(share, 1.4) + lift * mix(0.25, 1.0, share);
  return vec3(sin(angle) * r, height, cos(angle) * r);
}
/* tempo de queda ate chegar a esta distancia */
float getFallShare(float seconds) {
  return clamp(seconds / uCaptureSeconds, 0.0, 1.0);
}
/* direcao em que o ponto aparece para nos, com a luz curvada pelo buraco negro */
vec3 getApparentPosition(vec3 p) {
  float distance = length(uEye), r = max(length(p), 1.001);
  vec3 outward = uEye / distance;
  float along = clamp(dot(p, outward) / r, -1.0, 1.0);
  float angle = acos(along);
  vec3 side = p - outward * dot(p, outward);
  vec3 across = side / max(length(side), 1e-4);
  float low = 0.0, high = distance * 0.98, target = 1.0 / r;
  for (int i = 0; i < 14; i++) {
    float middle = 0.5 * (low + high);
    float u = getProximity(middle, asin(middle / distance) + angle);
    if (u > target) low = middle;
    else high = middle;
  }
  float sine = 0.5 * (low + high) * sqrt(1.0 - 1.0 / distance) / distance;
  return uEye + (across * sine - outward * sqrt(1.0 - sine * sine)) * length(uEye - p);
}
/* perto do horizonte, a luz perde energia ate sumir */
float getRedshift(float r) {
  return sqrt(max(1.0 - 1.0 / r, 0.0)) * smoothstep(1.02, 1.5, r);
}
