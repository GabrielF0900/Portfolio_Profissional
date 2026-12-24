uniform vec2 uOffset, uTangent;
uniform mat3 uView;
varying vec3 vRay;
void main() {
  vRay = uView * vec3((position.xy - uOffset) * uTangent, -1.0);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
