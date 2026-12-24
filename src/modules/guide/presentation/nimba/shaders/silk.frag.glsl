varying vec4 c;
varying vec3 w;
void main() {
  vec3 n = normalize(cross(dFdx(w), dFdy(w)));
  float f = pow(1.0 - abs(n.z), 2.0);
  gl_FragColor = vec4(c.rgb * c.a * (0.05 + f * 0.34), 1.0);
}
