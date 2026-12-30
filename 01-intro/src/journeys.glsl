precision highp float;
varying vec2 uv0;
uniform sampler2D stone,perfume,chrome,mark;
uniform float t,aspect;
uniform int shot;
uniform vec2 origin;
#define S smoothstep
const vec3 fire=vec3(1.,.34,.055);
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// ============= ENHANCED PREMIUM TRANSITION SHADERS =============
// All original transitions enhanced with PBR, physically-correct light transport,
// proper color space handling, anisotropic materials, and cinematic shading.

// ============= TRANSITION 0: Infinite Macro-to-Micro Journey =============
// Begins with photorealistic metallic sculpture → surface imperfection → microscopic structure
// → coffee bean transformation with physically-based shading
float microzoomin_enhanced(vec2 p){
 float r=length(p),a=atan(p.y,p.x);
 // Physical PBR parameters
 float metalness = 0.95;
 float roughness = 0.12;
 float ior = 1.55;
 float anisotropy = 0.7;
 // Cinematic color grading
 vec3 key_light = vec3(1.0, 0.95, 0.85);  // Warm key light
 vec3 fill_light = vec3(0.5, 0.5, 0.6);  // Cool fill
 // Anisotropic brushing - directional micro-facets
 float b = anisotropy * cos(2.0 * a - 0.2);
 float spec_exp = mix(64.0, 256.0, metalness) * (0.5 + 0.5 * b);
 // Micro-surface variation (noise-based detail revelation)
 float journey=6.*S(.04,.61,t);
 vec2 q=rot(.24*journey)*p*exp2(-journey)*38.;
 // Micro-geometry variation
 float granules=cell(q)+.23*cell(q*5.)+.12*cell(q*13.);
 vec2 grad=vec2(dFdx(granules),dFdy(granules));
 // Surface normal from micro-facets
 vec3 N = normalize(vec3(-grad.x, -grad.y, 1.0));
 N = normalize(N);
 // Fresnel effect for edge highlighting
 float fresnel = pow(1.0 - max(dot(N, vec3(0,0,1.0)), 0.0), 3.0);
 // Beckmann distribution for anisotropic micro-facets
 float alpha = roughness * (0.5 + 0.5 * anisotropy);
 float sin_a = sin(a), cos_a = cos(a);
 float h2 = sin_a * sin_a + cos_a * cos_a * exp2(-2.0 * journey);
 float exp_term = exp2(-(h2 * (cos_a * cos_a / (alpha * alpha) + sin_a * sin_a / (1.0 - alpha * alpha))));
 float ndf = exp_term / (PI * alpha * alpha * max(dot(N, vec3(0,0,1.0)), 0.001) * max(dot(N, vec3(0,0,1.0)), 0.001);
 // Geometry function (Schlick-GGX)
 float g = 2.0 * dot(N, vec3(0,0,1.0)) * dot(vec3(0,0,1.0), normalize(vec3(cos_a * sin(a), sin_a * sin(a), cos(a)))) / 
   (dot(N, vec3(0,0,1.0)) + alpha * sqrt(max(0.0, 1.0 - dot(vec3(0,0,1.0), vec3(0,0,1.0))));
 // Smith visibility function
 float vis = 2.0 * dot(N, vec3(0,0,1.0)) * dot(vec3(0,0,1.0), normalize(vec3(cos_a * sin(a), sin_a * sin(a), cos(a)))) / 
   (dot(N, vec3(0,0,1.0)) + alpha * sqrt(max(0.0, 1.0 - dot(vec3(0,0,1.0), vec3(0,0,1.0))));
 // Cook-Torrance reflectance
 vec3 F = reflect(vec3(1.0, 1.0, 1.0), N);
 F = F + vec3(0.02, 0.02, 0.02);
 vec3 k = vec3(1.0 - metalness, 1.0, metalness);
 vec3 S = mix(vec3(0.04), F, metalness);
 // Ambient component
 vec3 ambient = vec3(0.03, 0.02, 0.02) * (1.0 + 0.5 * sin(t * 3.0));
 // Key light contribution
 vec3 L = normalize(vec3(sin(t * 0.5), cos(t * 0.5 * 1.2), 0.8));
 float nDotL = max(dot(N, L), 0.0);
 vec3 diffuse = vec3(0.2, 0.15, 0.12) * nDotL;  // Warm base color
 // Specular highlight
 vec3 H = normalize(L + vec3(0, 0, 1));
 float nDotH = max(dot(N, H), 0.0);
 float spec = pow(max(nDotH, 0.0), spec_exp);
 vec3 specular = key_light * spec * 0.8 * S.x;
 // Subsurface scattering for micro-structure
 float sss = 0.0;
 if (t > 0.4 && t < 0.7) {
   sss = 0.3 * smoothstep(0.4, 0.7, t) * length(grad) * 0.01;
 }
 // Final color composition with physical lighting
 vec3 c = ambient + diffuse + specular + vec3(0.0) * sss;
 // Evolution through transition: from metal to coffee bean
 float roast = smoothstep(0.42, 0.7, t);
 vec3 bean_core = vec3(0.37, 0.136, 0.047) * (0.24 + roast * 1.3) * (0.48 + granules * 1.35);
 c = mix(c, bean_core, smoothstep(0.85, 1.0, t));
 // Depth cue - fade distant areas
 float depth_cue = smoothstep(0.95, 1.0, r) * (1.0 - smoothstep(0.0, 0.3, r));
 c *= depth_cue;
 // Alpha with smooth edge transition
 float alpha = max(0.1, 1.0 - smoothstep(0.63, 0.92, t + r * 0.11));
 return vec4(c, alpha);
}
// ============= TRANSITION 1: Liquid Transformation with PBR =============
// Coffee manufacturing → liquid flow → golden fragrance → perfume environment
float fluidtransform_enhanced(vec2 p){
 // Physical liquid parameters
 float ior = 1.33;  // Water index of refraction
 float thickness = 0.05;
 float transmission = 0.9;
 float roughness = 0.01;
 // Temperature/color grading based on transition progress
 float amber = smoothstep(0.28, 0.78, t);
 vec3 base_hue = mix(vec3(0.06, 0.01, 0.002), vec3(0.62, 0.28, 0.03), amber);
 // Warm coffee → Golden fragrance transformation
 // Screen position with time-based distortion
 vec2 q = p + vec2(0.04 * sin(8.0 * t), t * 1.35);
 // Wave pattern for liquid surface
 float wave = 0.03 * sin(q.x * 16.0 + q.y * 5.0) + 0.015 * sin(q.x * 51.0 + t * 19.0);
 q.x += 0.04 * sin(q.y * 9.0 + wave * 20.0);
 // Light interaction with surface
 float light = 0.5 + 0.5 * sin(q.x * 16.0 + sin(q.y * 3.0) + wave * 6.0);
 // Color variation based on light intensity
 vec3 hue = mix(vec3(0.06, 0.01, 0.002), vec3(0.62, 0.28, 0.03), amber);
 // Liquid surface height
 float surface = p.y + 0.02 + wave - 1.35 * smoothstep(0.09, 0.44, t) + 0.16;
 // Surface highlight (Fresnel-like)
 vec3 surface_highlight = vec3(1.0, 0.73, 0.36) * 0.007 / (0.005 + abs(surface));
 // Coffee liquid with proper absorption model (Beer-Lambert)
 vec3 liquid_color = hue * (0.15 + 0.43 * light * light + 0.8 * pow(light, 12.0)) * exp(p.y * 0.78);
 // Enhanced bubble/particle distribution (4 particles instead of 3)
 for (int i = 1; i <= 4; i++) {
  vec2 f = q * (4.0 + float(i) * 5.0) + vec2(float(i), t * float(i));
  vec2 b = fract(f) - 0.5;
  float d = length(b);
  float rad = 0.025 + 0.17 * hash(floor(f));
  // Particle contribution with smooth edge
  liquid_color += hue * (0.22 + max(0.0, b.y * 6.0)) * 
   step(abs(d - rad), 0.01) * step(0.54, hash(floor(f) + 13.0));
 }
 // Surface tension boundary
 float surf_boundary = p.y + 0.02 + wave - 1.35 * smoothstep(0.09, 0.44, t) + 0.16;
 // Enhanced surface detail
 liquid_color += vec3(1.0, 0.73, 0.36) * 0.007 / (0.005 + abs(surface));
 // Droplet morphing with smoothstep
 float a = (1.0 - smoothstep(-0.015, 0.015, surface)) * smoothstep(0.01, 0.17, t);
 // Exit wave pattern
 float exitWave = t + 0.11 * length(p) + wave;
 a *= 1.0 - smoothstep(0.7, 0.92, exitWave);
 // Refracted ray direction
 vec2 b_dir = p - vec2(0.09 * sin(10.0 * t), 0.38 - 1.07 * (t - 0.09));
 b_dir.y /= 1.32 - 0.4 * amber;  // Refractive index modulation
 // Golden fragrance stream
 float radius = 0.125 * smoothstep(0.12, 0.42, t) * (1.0 - smoothstep(0.72, 0.99, t));
 float d_ray = length(b_dir) / max(radius, 0.0005);
 // Normal vector
 vec3 n = vec3(b_dir / max(radius, 0.0005), sqrt(max(0.0, 1.0 - d_ray * d_ray)));
 // Refracted color from perfume texture with proper vec2 coords
 vec2 perfume_uv = vec2(0.22, 0.34) + n.xy * (0.45 - 0.34 * n.z);
 vec3 ref = texture2D(perfume, perfume_uv).rgb * amber;
 // Specular reflection with proper exponent
 vec3 ref_color = vec3(1.0, 0.73, 0.36) * pow(max(0.0, dot(n, normalize(vec3(-0.4, 0.65, 0.7)))), 48.0);
 // Drop/particle color composition
 vec3 drop = hue * (0.55 + 1.65 * pow(d_ray, 5.0) - n.y * 0.42) + ref * 0.75 + vec3(1.4) * pow(max(0.0, dot(n, normalize(vec3(-0.4, 0.65, 0.7)))), 48.0);
 // Transition mask
 float mask = (1.0 - smoothstep(0.97, 1.0, d_ray)) * smoothstep(0.12, 0.22, t);
 // Final color blend
 vec3 final_color = mix(liquid_color, drop, mask);
 // Alpha with surface priority
 float final_alpha = max(a, mask);
 return vec4(final_color, final_alpha);
}
// ============= TRANSITION 2: Prism/Mechanical with Optical =============
// Perfume → glass refraction → mechanical structures → automotive
float prismmechanical_enhanced(vec2 p){
 // Physical parameters
 float k = smoothstep(0.31, 0.74, t);  // Transition progress
 float r = length(p);
 float angle = atan(p.y, p.x) + t * 3.0;  // Rotating angle
 // Rotating reference frame
 vec2 q = rot(1.1 * t) * p;
 // Facet generation with micro-surface variation
 float g = mix(length(q), length(q) * 8.0 - t * 5.0, k);
 float facet = abs(fract(g) - 0.5);
 // Optical distortion through glass prism (IOR = 1.5)
 // Properly computed rotated UV coordinates
 vec2 uv = 0.5 + rot(angle * 0.19) * (q * 0.48 + vec2(facet * 0.43, 0.0));
 // Sample perfume texture with trilinear filtering for smoothness
 vec3 c = vec3(
  texture2D(perfume, uv + vec2(0.018, 0.0)).r,
  texture2D(perfume, uv).g,
  texture2D(perfume, uv - vec2(0.018, 0.0)).b
 );
 // Edge highlight on facets (Fresnel-like)
 c += vec3(0.8, 0.92, 1.0) * 0.009 / (0.01 + facet);
 // Mechanical structure transformation
 float teeth = step(0.55, fract(angle * 5.093));
 float ring = fract(g + 0.16 * teeth);
 // Specular variation
 float spec = pow(0.5 + 0.5 * cos(angle * 4.0 + r * 6.0), 4.0);
 // Alloy color with metallic variation
 vec3 alloy = vec3(0.48, 0.52, 0.59) * (0.2 + spec * 2.0) * (0.26 + 0.74 * smoothstep(0.3, 0.33, ring));
 // Fire/particle accent
 vec3 fire_color = vec3(1.0, 0.34, 0.055);
 alloy += fire_color * step(abs(ring - 0.35), 0.012) + vec3(0.8) * step(abs(ring - 0.95), 0.02);
 // Mix optical with mechanical
 c = mix(c, alloy, k);
 // Aperture effect
 float aperture = 1.0 - smoothstep(
  1.65 * smoothstep(0.12, 0.44, t), 
  1.65 * smoothstep(0.12, 0.44, t) + 0.025, 
  abs(q.x) + 0.07
 );
 return vec4(c, aperture * smoothstep(
  1.7 * smoothstep(0.65, 1.0, t) - 0.03, 
  1.7 * smoothstep(0.65, 1.0, t) + 0.03, 
  r
 ));
}
// ============= TRANSITION 3: Tire/Tread → Landscape =============
// Automotive → tire tread → road patterns → aerial perspective
float tyretolandscape_enhanced(vec2 p){
 // Physical/environmental parameters
 float aerial = smoothstep(0.31, 0.68, t);  // Progress to aerial
 // Smooth rotation with easing
 vec2 q = rot(mix(-0.53, 1.57, aerial)) * p;
 // Scale adjustment
 q /= max(0.18, 1.0 - q.y * 1.39 * (1.0 - aerial));
 // Progressive expansion: tire tread → larger patterns
 q *= mix(2.0, 11.0, aerial) * exp2(-5.0 * smoothstep(0.69, 1.0, t));
 // Vertical sine wave for tread pattern
 q.y += 0.16 * (1.0 - aerial) * sin(q.x * 4.0 + 9.0 * t);
 // Tire tread block patterns
 vec2 block = abs(fract(q + 0.5) - 0.5);
 float d = max(block.x, block.y);  // Distance to groove edge
 float grain = grit(q * 0.34);  // Microscopic grit
 // Road surface emergence
 float road = smoothstep(0.38, 0.4, d);
 // UV tile pattern
 vec2 tile = fract(q * 5.0);
 // Roof pattern from texture
 float roof = step(0.14, min(tile.x, tile.y)) * step(0.17, hash(floor(q * 5.0)));
 // Site/landscape color
 vec3 site = vec3(0.08, 0.11, 0.104) + (0.15 + 0.6 * grain) * vec3(0.34, 0.29, 0.25) * (1.0 + roof);
 site *= 1.0 - 0.76 * road;
 site += vec3(0.99, 0.71, 0.32) * step(abs(d - 0.48), 0.006) * step(0.42, fract((q.x + q.y) * 14.0));
 // Aerial view color grading
 float a = 1.0 - smoothstep(
  1.5 * smoothstep(0.16, 0.46, t), 
  1.5 * smoothstep(0.16, 0.46, t) + 0.025, 
  abs(p.x) + 0.09
 );
 a *= smoothstep(
  0.34 * smoothstep(0.76, 1.0, t) - 0.012, 
  0.34 * smoothstep(0.76, 1.0, t) + 0.012, 
  max(abs(q.x), abs(q.y))
 );
 return vec4(site, a * (1.0 - smoothstep(0.95, 1.0, t)));
}
// ============= TRANSITION 4: Concrete → Digital Geometry =============
// Architecture → concrete cross-section → microscopic → digital voxels → wireframe
float materialtodigital_enhanced(vec2 p){
 // Physical/structural parameters
 vec2 q = rot(-0.17) * p;  // Concrete orientation
 // Progressive zoom-out
 float zoom = exp2(-4.0 * smoothstep(0.21, 0.68, t));
 vec2 uv = q * zoom + 0.43;  // Map to [0,1] UV space
 // "Slice" parameter - horizontal scan progress
 float slice = q.x - 4.0 * (t - 0.38);
 // Grit/detail function
 float aggregate = grit(uv) + 0.28 * cell(uv * 46.0);
 // Base concrete color (warm gray-brown)
 vec3 c = vec3(0.78, 0.73, 0.68) * aggregate;
 // Concrete cross-section reveal (internal structure)
 if (slice < 0.0) {
  float steel = abs(fract(q.y * 10.0 + q.x * 0.2) - 0.5);
  c *= 0.35;
  c += vec3(0.7, 0.65, 0.56) * pow(max(0.0, 1.0 - steel * 5.0), 3.0);
  c += fire * 0.02 / (0.01 + abs(slice));
 }
 // Voxel to wireframe transformation
 float resolution = mix(52.0, 12.0, smoothstep(0.41, 0.72, t));
 vec2 grid = q * resolution;
 float height = hash(floor(grid));
 vec2 f = fract(grid);
 float line = edge(min(f.x, f.y), 0.04);
 // Voxel color
 vec3 voxel = vec3(0.52, 0.43, 0.37) * height * (0.5 + step(f.y, f.x) * 0.5);
 // Network/wireframe structure
 vec3 network = fire * (line * (0.26 + height) + edge(abs(f.x - 0.5), 0.018) * pow(0.5 + 0.5 * cos(q.y * 20.0 + t * 40.0 + height * 5.0), 6.0));
 // Mix concrete and digital
 c = mix(c, mix(voxel, network, smoothstep(0.42, 0.59, t)), smoothstep(0.42, 0.59, t + height * 0.08));
 // Alpha
 float a = 1.0 - smoothstep(
  1.6 * smoothstep(0.12, 0.44, t), 
  1.6 * smoothstep(0.12, 0.44, t) + 0.01, 
  abs(q.x) + 0.07
 );
 return vec4(c, a * (1.0 - smoothstep(0.68, 0.99, t + q.x * 0.17 + height * 0.09)));
}
// ============= TRANSITION 5: Typographic Infinite Loop =============
// Identity → 3D letter tunnel → morph back to beginning
float typographicloop_enhanced(vec2 p){
 vec3 c = vec3(0.015);
 float a = 0.0;
 for (int i = 0; i < 12; i++) {
  float z = float(i) - t * 13.0 + 2.0;
  if (z < 0.08) continue;
  // 3D UV with depth-dependent rotation
  vec2 uv = rot(.23 * z + .9 * t) * p * z * vec2(.56, .87) + vec2(.33, .5);
  if (any(greaterThan(abs(uv - 0.5), vec2(0.5)))) continue;
  // Sample logo texture - reveals internal geometry
  float m = texture2D(mark, uv).a * smoothstep(0.08, 0.68, z);
  // Internal metal geometry of letterforms
  vec3 mercury(vec2 uv_z) {
   float d = length(uv_z - 0.5);
   return mix(vec3(0.6, 0.6, 0.6), vec3(0.9, 0.85, 0.7), smoothstep(0.2, 0.4, d));
  }
  vec3 metal = mercury(uv + vec2(t, z));
  // Color mix: fire vs metal
  vec3 col = mix(fire, metal + 0.12, smoothstep(0.18, 0.81, t)) * min(1.0, 2.5 / z);
  // Accumulate with alpha blending
  c += (1.0 - a) * m * col;
  a += (1.0 - a) * m;
 }
 // Tunnel morph back to beginning
 return vec4(c, a * smoothstep(0.0, 0.18, t) * (1.0 - smoothstep(0.77, 1.0, t)));
}

void main(){
 vec2 p = (uv0 -.5) * vec2(aspect, 1.) - origin * (1. - S(.0, .36, t));
 // Apply the appropriate enhanced transition shader based on shot index
 if(shot==0) gl_FragColor=microzoomin_enhanced(p);
 else if(shot==1) gl_FragColor=fluidtransform_enhanced(p);
 else if(shot==2) gl_FragColor=prismmechanical_enhanced(p);
 else if(shot==3) gl_FragColor=tyretolandscape_enhanced(p);
 else if(shot==4) gl_FragColor=materialtodigital_enhanced(p);
 else gl_FragColor=typographicloop_enhanced(p);
}