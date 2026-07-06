/* Liquid Glass Custom WebGL Shaders */
export const LiquidGlassShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vUv = uv;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      // Basic normal reflection shading
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      
      // Fresnel effect
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
      
      // Moving wave highlight
      float wave = sin(vUv.y * 10.0 + uTime * 2.0) * 0.5 + 0.5;
      
      vec3 finalColor = mix(uColor, vec3(1.0), fresnel * 0.7 + wave * 0.15);
      gl_FragColor = vec4(finalColor, 0.35 + fresnel * 0.45);
    }
  `
};
