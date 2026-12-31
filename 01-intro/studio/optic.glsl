varying vec2 xy;
uniform float focus;
uniform float time;
uniform vec3 accent;
void main(){
 vec2 p = xy / 0.53;
 float r = length(p);
 float a = atan(p.y, p.x);
 float swirl = a + time * 0.55;

 // Deep coated glass cavity
 vec3 color = vec3(0.006, 0.009, 0.018);

 // Stacked internal lens element reflections & subtle thin-film cyan/magenta/gold tint
 for (int i = 0; i < 5; i++) {
  float f = float(i);
  vec2 offset = vec2(sin(time * 0.7 + f * 1.15), cos(time * 0.6 + f * 1.05)) * 0.032 * (1.0 + f * 0.85);
  vec2 q = p + offset;
  float l = length(q);
  float caustic = pow(max(0.0, 1.0 - length(q - vec2(0.20, -0.31) + 0.085 * f) * 1.48), 5.5);
  vec3 coat = mix(vec3(0.11, 0.36, 0.54), vec3(0.42, 0.16, 0.48), 0.5 + 0.5 * sin(f * 1.7 + r * 3.0));
  color += coat * caustic * (0.95 - f * 0.12);
  float ringR = 0.28 + 0.135 * f;
  color += mix(vec3(0.14, 0.26, 0.38), accent * 0.42, f * 0.16)
    * exp(-abs(l - ringR) * 145.0)
    * (0.55 + 0.45 * sin(swirl * 3.0 + f));
 }

 // 10-blade chamfered aperture iris with subtle radial brushed anisotropy
 float blades = 10.0;
 float sector = 6.2831853 / blades;
 float k = cos(mod(swirl, sector) - sector * 0.5) * r;
 float iris = 0.135 + 0.31 * focus;
 float bladeMask = smoothstep(iris - 0.002, iris + 0.013, k) * (1.0 - smoothstep(0.46, 0.84, r));
 float brush = 0.58 + 0.42 * sin((a + r * 6.0) * 18.0 + 0.4);
 float bladeSeam = smoothstep(0.018, 0.003, abs(mod(swirl, sector) - sector * 0.5) * r);
 vec3 bladeCol = vec3(0.065, 0.068, 0.082) * brush + vec3(0.04, 0.042, 0.05) * (1.0 - bladeSeam);
 color += bladeMask * bladeCol;
 // Warm beveled edge catchlight on the aperture blades
 color += mix(vec3(0.62, 0.26, 0.07), accent, 0.55) * exp(-abs(k - iris) * 90.0) * 0.92;

 // Curved front-element specular reflections (studio softbox + accent strip)
 float nz = sqrt(max(0.02, 1.0 - min(0.99, r * r)));
 vec3 N = normalize(vec3(p, nz));
 vec3 V = normalize(vec3(0.10 * sin(time * 0.8), 0.08, -1.0));
 vec2 refl = reflect(V, N).xy;

 float boxTop = smoothstep(0.48, 0.53, refl.y) * (1.0 - smoothstep(0.71, 0.77, refl.y))
              * smoothstep(-0.74, -0.66, refl.x) * (1.0 - smoothstep(0.28, 0.36, refl.x));
 float boxSide = smoothstep(-0.82, -0.76, refl.x) * (1.0 - smoothstep(-0.56, -0.50, refl.x))
               * smoothstep(-0.32, -0.25, refl.y) * (1.0 - smoothstep(0.38, 0.45, refl.y));
 float fresnel = pow(1.0 - nz, 3.2);

 color += vec3(0.68, 0.80, 1.0) * boxTop * 0.72;
 color += vec3(0.42, 0.56, 0.78) * boxSide * 0.32;
 color += accent * pow(max(0.0, dot(refl, normalize(vec2(0.84, -0.52)))), 18.0) * 0.95;

 // Subtle anti-reflective chromatic edge sheen
 color += mix(vec3(0.12, 0.24, 0.42), vec3(0.34, 0.14, 0.38), clamp(p.x * 0.5 + 0.5, 0.0, 1.0)) * fresnel * 1.15;
 // Depth glow as the camera dives through the open iris
 color += accent * pow(focus, 4.2) * exp(-r * 6.5) * 0.85;

 gl_FragColor = vec4(color, 1.0);
}
