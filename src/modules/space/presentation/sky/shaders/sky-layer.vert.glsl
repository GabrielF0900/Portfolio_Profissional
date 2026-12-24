uniform mat3 uSkyRotation;
varying vec3 vDirection;
varying vec2 vUv;
void main() {
  vDirection = position;
  vUv = uv;
  gl_Position = projectionMatrix * vec4(uSkyRotation * position, 1.0);
  gl_Position.z = gl_Position.w * 0.99999;
}
