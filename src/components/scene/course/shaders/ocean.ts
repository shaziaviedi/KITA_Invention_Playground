import {
  Color,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector4,
} from "three";
import { palette } from "../../../../styles/palette";
import { OCEAN_WAVES } from "../../../../simulation/ocean";
import { METERS_PER_UNIT } from "../../../../parts/catalog";

export function createOceanMaterial() {
  return new ShaderMaterial({
    fog: true,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      time: { value: 0 },
      waves: {
        value: OCEAN_WAVES.map(
          (w) =>
            new Vector4(
              w.direction[0] * w.k,
              w.direction[1] * w.k,
              w.amplitude,
              w.omega,
            ),
        ),
      },
      phases: { value: OCEAN_WAVES.map((w) => w.phase) },
      deepColor: { value: new Color(palette.ocean) },
      crestColor: { value: new Color(palette["ocean-crest"]) },
      skyColor: { value: new Color(palette["ocean-sky"]) },
    },
    vertexShader: `
      uniform float time;
      uniform vec4 waves[3];
      uniform float phases[3];
      varying vec3 surfaceNormal;
      varying vec3 worldPoint;
      #include <fog_pars_vertex>
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
        float h = 0.0;
        vec2 slope = vec2(0.0);
        for (int i = 0; i < 3; i++) {
          float angle = dot(waves[i].xy, p.xz * ${METERS_PER_UNIT.toFixed(1)}) - waves[i].w * time + phases[i];
          h += waves[i].z * sin(angle);
          slope += waves[i].z * waves[i].xy * cos(angle);
        }
        p.y = h / ${METERS_PER_UNIT.toFixed(1)};
        surfaceNormal = normalize(vec3(-slope.x, 1.0, -slope.y));
        worldPoint = p;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform vec3 deepColor;
      uniform vec3 crestColor;
      uniform vec3 skyColor;
      varying vec3 surfaceNormal;
      varying vec3 worldPoint;
      #include <fog_pars_fragment>
      void main() {
        vec3 n = normalize(surfaceNormal);
        vec3 eye = normalize(cameraPosition - worldPoint);
        vec3 sun = normalize(vec3(-0.4, 0.85, -0.3));
        float fresnel = 0.03 + 0.65 * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
        float glint = pow(max(dot(n, normalize(sun + eye)), 0.0), 100.0);
        vec3 color = mix(deepColor, crestColor, 0.35 + 0.3 * dot(n, sun));
        color = mix(color, skyColor, fresnel) + vec3(0.9, 0.86, 0.72) * glint * 0.55;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}
