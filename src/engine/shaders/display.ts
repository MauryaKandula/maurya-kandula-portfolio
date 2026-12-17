/** Shared GLSL: simplex noise (Ashima/McEwan, MIT), procedural studio environment, and coherent MK fluid erosion. */
export const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const envGLSL = /* glsl */ `
uniform float uLightAngle; uniform float uLightPower; uniform vec3 uAccent;
// Procedural studio: obsidian dome, a blue horizon band, two strip softboxes and a cyan kicker.
vec3 studioEnv(vec3 r){
  float y = r.y;
  vec3 col = mix(vec3(0.002,0.007,0.022), vec3(0.018,0.06,0.16), smoothstep(-0.6,0.9,y));
  col += vec3(0.26,0.58,1.0) * exp(-pow(abs(y-0.02)*5.2,2.0)) * 0.6;
  float a = atan(r.z, r.x) + uLightAngle;
  float box1 = smoothstep(0.90,0.965,cos(a-0.55)) * smoothstep(0.05,0.35,y) * (1.0-smoothstep(0.75,0.95,y));
  float box2 = smoothstep(0.93,0.985,cos(a+2.3)) * smoothstep(-0.35,0.0,y) * (1.0-smoothstep(0.45,0.75,y));
  float top  = smoothstep(0.82,0.98,y);
  col += vec3(0.92,0.97,1.0) * box1 * 3.35 * uLightPower;
  col += uAccent * box2 * 2.75 * uLightPower;
  col += vec3(0.55,0.82,1.0) * top * 1.15 * uLightPower;
  col += vec3(0.0,0.35,0.72) * smoothstep(0.7,1.0,-y) * 0.55;
  return col;
}
`;

/** Shared coherent erosion scalar (0..1): grazing edges & scroll-facing contours erode first into ocean currents. */
export const erosionGLSL = /* glsl */ `
float erosionField(vec3 localPos, vec3 nL, vec2 vel, float scrollDir, float t){
  vec2 adv = clamp(vel * 0.0012, -0.35, 0.35);
  float n1 = snoise(localPos * 1.65 + vec3(adv.x, adv.y, t * 0.16));
  float n2 = snoise(localPos * 3.6 - vec3(t * 0.22, adv.y * 1.4, 0.0));
  float fbm = clamp(0.5 + 0.34 * n1 + 0.16 * n2, 0.0, 1.0);
  // Edges and scroll-leading rim dissolve earlier than the core spine, keeping reconstruction coherent.
  float edgeBias = mix(0.0, 0.24, 1.0 - abs(nL.z));
  float outerBias = clamp((abs(localPos.x) * 0.45 + abs(localPos.y) * 0.35) * 0.22, 0.0, 0.22);
  float dirBias = clamp((-localPos.y * scrollDir * 0.14 + 0.08), 0.0, 0.22);
  return clamp(fbm * 0.62 + 0.38 - edgeBias * 0.55 - outerBias * 0.45 - dirBias * 0.35, 0.0, 1.0);
}
`;

/** Full-screen composite: renders the fluid + absorbed midnight-blue MK currents inside an Abyss Infinity ocean. */
export const compositeVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;

export const compositeFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uDye; uniform sampler2D uVel; uniform sampler2D uInk;
uniform vec2 uRes; uniform vec2 uDyeTexel; uniform vec2 uInkTexel; uniform float uTime;
uniform float uBloom; uniform float uRefr; uniform float uRefl; uniform float uScroll; uniform vec2 uMono;
uniform float uDive; uniform float uScatter; uniform float uSediment; uniform float uDepth;
uniform float uBackdrop; uniform float uWave; uniform float uCaustic; uniform float uAbsorb;
${envGLSL}
float H(vec2 uv){ vec3 d = texture2D(uDye, uv).rgb; return dot(d, vec3(0.25, 0.5, 0.25)); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

vec3 backdrop(vec2 uv, float asp, float depth){
  vec2 c = uv - vec2(uMono.x, uMono.y);
  float rr = length(vec2(c.x * asp, c.y));
  // 5-zone bathymetry: SURFACE (0-15%) -> TWILIGHT (15-35%) -> MIDNIGHT (35-60%) -> ABYSS (60-85%) -> HADAL CORE (85-100%)
  float wTwi = smoothstep(0.10, 0.22, depth);
  float wMid = smoothstep(0.30, 0.46, depth);
  float wAby = smoothstep(0.55, 0.72, depth);
  float wHad = smoothstep(0.82, 0.94, depth);

  vec3 surfaceCol = mix(vec3(0.008, 0.063, 0.157), vec3(0.024, 0.149, 0.322), 1.0 - smoothstep(0.0, 1.30, rr));
  vec3 twilightCol = mix(vec3(0.004, 0.043, 0.118), vec3(0.012, 0.094, 0.227), 1.0 - smoothstep(0.0, 1.25, rr));
  vec3 midnightCol = mix(vec3(0.004, 0.020, 0.063), vec3(0.004, 0.043, 0.125), 1.0 - smoothstep(0.0, 1.15, rr));
  vec3 abyssCol = mix(vec3(0.000, 0.008, 0.031), vec3(0.000, 0.016, 0.047), 1.0 - smoothstep(0.0, 1.05, rr));
  vec3 hadalCol = vec3(0.000, 0.006, 0.020);

  vec3 base = mix(surfaceCol, twilightCol, wTwi);
  base = mix(base, midnightCol, wMid);
  base = mix(base, abyssCol, wAby);
  base = mix(base, hadalCol, wHad);

  base += vec3(0.0, 0.16, 0.46) * exp(-rr * rr * 4.6) * (0.72 - 0.62 * wAby);
  // Subtle distant submerged abyssal ridge / monolith silhouette in mid-ocean depth
  float ridgeMask = smoothstep(0.14, 0.36, depth) * (1.0 - smoothstep(0.76, 0.96, depth));
  float ridgeH = 0.15 + 0.055 * sin(uv.x * 7.2 + depth * 1.4) + 0.025 * cos(uv.x * 19.0 - 0.8);
  float ridge = (1.0 - smoothstep(ridgeH - 0.012, ridgeH + 0.025, uv.y)) * ridgeMask;
  base = mix(base, vec3(0.001, 0.004, 0.012), ridge * 0.72);
  // Mid-distance bioluminescent sonar datum arcs drifting gently with scroll
  float arcR = length((uv - vec2(uMono.x, uMono.y - 0.08 + depth * 0.08)) * vec2(asp, 1.0));
  float sonar = exp(-abs(arcR - 0.44) * 95.0) + 0.6 * exp(-abs(arcR - 0.72) * 80.0);
  base += vec3(0.0, 0.48, 0.86) * sonar * (0.04 + 0.09 * wMid * (1.0 - 0.55 * wHad));
  // Subtle architectural grid fade
  vec2 g = vec2(uv.x * asp, uv.y) * 14.0 + vec2(0.0, depth * 3.0);
  vec2 f = abs(fract(g) - 0.5);
  float line = max(smoothstep(0.486, 0.5, f.x), smoothstep(0.486, 0.5, f.y));
  base += vec3(0.22, 0.52, 0.92) * line * 0.024 * (1.0 - smoothstep(0.2, 1.35, rr)) * (1.0 - wAby * 0.82);

  return base * uBackdrop * mix(1.18, 0.48, wAby * (1.0 - 0.35 * wHad));
}

void main(){
  vec2 uv = vUv; float asp = uRes.x / uRes.y;
  float depth = clamp(max(uDepth, uScroll), 0.0, 1.0);
  float wAby = smoothstep(0.55, 0.82, depth);
  vec2 e = uDyeTexel * 1.6;
  float h = H(uv);
  float hl = H(uv - vec2(e.x,0.0)), hr = H(uv + vec2(e.x,0.0)), ht = H(uv + vec2(0.0,e.y)), hb = H(uv - vec2(0.0,e.y));
  vec2 g = vec2(hr - hl, ht - hb);

  // Sample absorbed midnight-blue MK concentration & its gradient
  vec2 ie = uInkTexel * 2.0;
  vec2 ink = texture2D(uInk, uv).rg;
  float il = texture2D(uInk, uv - vec2(ie.x, 0.0)).r;
  float ir = texture2D(uInk, uv + vec2(ie.x, 0.0)).r;
  float it = texture2D(uInk, uv + vec2(0.0, ie.y)).r;
  float ib = texture2D(uInk, uv - vec2(0.0, ie.y)).r;
  vec2 inkG = vec2(ir - il, it - ib);
  float darkMass = clamp(ink.r, 0.0, 1.25);

  vec3 n = normalize(vec3(-(g * 5.5 + inkG * 3.8) * uRefl, 1.0));
  vec2 vel = texture2D(uVel, uv).xy;
  float speed = length(vel);

  // Optical distortion + subtle dispersion driven by fluid thickness and absorbed MK currents
  vec2 off = -(g * (0.8 * uRefr) * (0.6 + h)) - inkG * (0.58 * uRefr);
  vec3 bg;
  bg.r = backdrop(uv + off * 0.97, asp, depth).r;
  bg.g = backdrop(uv + off * 1.00, asp, depth).g;
  bg.b = backdrop(uv + off * 1.03, asp, depth).b;

  // Liquid-metal film shading
  float cover = smoothstep(0.012, 0.32, h);
  vec3 R = normalize(vec3(n.xy * 3.2, 0.55));
  vec3 env = studioEnv(R);
  float ndv = clamp(n.z, 0.0, 1.0);
  float fres = 0.18 + 0.82 * pow(1.0 - ndv, 3.0);
  vec3 tint = mix(vec3(0.0,0.45,1.0), vec3(0.55,0.95,1.0), clamp(h * 0.6, 0.0, 1.0));
  vec3 film = env * (0.25 + 0.75 * fres) * vec3(0.8, 0.92, 1.0);
  film += tint * (0.05 + 0.14 * h);
  float gm = length(g);
  film += vec3(0.7,0.95,1.0) * smoothstep(0.004, 0.048, gm) * 0.52 * uRefl;
  film += vec3(0.0,0.6,1.0) * clamp(speed * 0.004, 0.0, 0.5) * cover;
  vec3 col = mix(bg, film / (1.0 + film * 0.6), cover * 0.9);

  // Refracted waterline caustic
  vec2 q = (uv - uMono + clamp(off, -0.06, 0.06) * 0.38) * vec2(asp, 1.0);
  float phase = uTime * 0.21 + uScroll * 3.0;
  float fold = sin(4.4*q.x + phase) * 0.08 + 0.034*sin(8.5*q.x - phase);
  float crest = q.y + 0.22 - 0.34*q.x - fold;
  float seam = crest + 0.04*sin(5.0*q.x + 3.0*q.y + phase) - 0.016;
  float glow = exp(-abs(crest)*13.0);
  float edge = exp(-abs(seam)*105.0) + 0.55*exp(-abs(crest)*220.0);
  float focus = mix(0.45, 1.0, smoothstep(0.6,1.4,asp)) * exp(-q.x*q.x*4.0) * (1.0 - 0.68*cover);
  col += (vec3(0.0,0.16,0.53)*glow + vec3(0.06,0.52,0.97)*edge) * uWave * focus * (1.0 - 0.4 * uAbsorb);

  // Refracted shafts from the ocean surface
  vec2 water = uv + clamp(off, -0.04, 0.04) * 0.22;
  float fall = 1.0 - water.y;
  float source = mix(0.5, 0.72, smoothstep(0.48,0.9,uDive)) - 0.14*depth;
  float ray = ((water.x-source)*asp + 0.19*fall) / (0.48 + fall);
  float drift = uTime * 0.105;
  float bends = 0.38*sin(ray*11.0+drift) + 0.19*sin(ray*17.0-drift*1.3);
  float caustic = 0.5 + 0.5*cos(24.0*ray + bends*6.0 + drift);
  float sun = exp(-ray*ray*1.9 - fall*2.55);
  float shafts = (0.42 + caustic*caustic*0.44 + 0.14*sin(ray*72.0 + 4.0*bends)) * sun;
  vec3 scattering = mix(vec3(0.045,0.48,0.82), vec3(0.002,0.024,0.09), smoothstep(0.08, 0.65, depth));
  col += scattering * shafts * uScatter * (1.58 - smoothstep(0.05, 0.72, depth) * 1.44);

  // Distant ocean floor caustics
  vec2 floorUv = vec2(water.x * asp, water.y * 1.4) + off * 0.24;
  float c1 = sin(floorUv.x * 12.0 + floorUv.y * 8.0 + drift);
  float c2 = sin(floorUv.x * -9.0 + floorUv.y * 11.0 - drift * 0.7 + c1 * 0.6);
  float lace = pow(max(0.0, 1.0 - abs(c1 + c2)), 11.0);
  col += vec3(0.01,0.16,0.32) * lace * uCaustic * (0.44 - wAby * 0.34) * (1.0 - smoothstep(0.15,0.9,uv.y));
  col *= 1.0 - wAby * 0.44;

  // Hadal Core (85-100%): luminous submerged intelligence core radiating out of trench darkness
  float wHad = smoothstep(0.82, 0.94, depth);
  if (wHad > 0.001) {
    vec2 hc = (uv - vec2(0.5, 0.50) + clamp(off, -0.04, 0.04) * 0.18) * vec2(asp, 1.0);
    float hr = length(hc);
    float angle = atan(hc.y, hc.x);
    float pulse = 0.84 + 0.16 * sin(uTime * 0.85);
    float coreGlow = exp(-hr * hr * 12.0) * 0.52 * pulse;
    float ray = exp(-hr * 3.8) * pow(0.5 + 0.5 * cos(angle * 6.0 + uTime * 0.15), 4.0) * 0.08;
    float ring1 = exp(-abs(hr - 0.22) * 110.0) * (0.45 + 0.55 * cos(angle * 3.0 + uTime * 0.28));
    float ring2 = exp(-abs(hr - 0.38) * 125.0) * (0.40 + 0.60 * sin(angle * 2.0 - uTime * 0.19));
    float ring3 = exp(-abs(hr - 0.58) * 140.0) * (0.42 + 0.58 * cos(angle * 8.0));
    col += (vec3(0.0, 0.58, 0.98) * (coreGlow + ray) + vec3(0.06, 0.84, 1.0) * (ring1 * 0.30 + ring2 * 0.21 + ring3 * 0.13)) * wHad * uBackdrop;
  }

  // Transported midnight-blue titanium current from dissolved MK
  if (darkMass > 0.003 || ink.g > 0.003) {
    float massW = smoothstep(0.02, 0.85, darkMass);
    vec3 currentCol = vec3(0.003, 0.018, 0.062);
    col = mix(col, currentCol, massW * 0.74);
    float ridge = smoothstep(0.015, 0.16, length(inkG)) * uRefl;
    col += vec3(0.04, 0.44, 0.86) * ridge * (0.5 + 0.5 * massW);
    col += vec3(0.18, 0.86, 1.0) * ink.g * 0.24;
  }

  if (uSediment > 0.0) {
    vec2 grid = (q + vec2(0.0, 0.012*uTime + uScroll*0.65)) * 11.0;
    grid += q * 13.0 * smoothstep(0.07, 0.54, uDive);
    vec2 cell = floor(grid);
    float seed = hash12(cell);
    vec2 mote = fract(grid) - 0.15 - 0.7*vec2(seed, hash12(cell+3.7));
    float sparkle = 0.55 + 0.45*cos(seed*40.0 + uTime*0.71);
    float pixel = clamp(24.0/uRes.y, 0.013, 0.04);
    float dust = (1.0 - smoothstep(0.0, pixel*1.5, length(mote))) * sparkle;
    col += vec3(0.44,0.88,1.0) * dust * uSediment * step(0.70,seed) * (0.34 + sun + depth * 0.85);

    // Foreground parallax marine-snow bokeh layer
    vec2 grid2 = (q + vec2(0.0, 0.026*uTime + uScroll*1.45)) * 5.5;
    vec2 cell2 = floor(grid2);
    float seed2 = hash12(cell2 + 17.3);
    vec2 mote2 = fract(grid2) - 0.20 - 0.6*vec2(seed2, hash12(cell2+9.1));
    float bokeh = exp(-dot(mote2, mote2) * 38.0) * (0.55 + 0.45 * sin(seed2 * 28.0 + uTime * 0.55));
    col += vec3(0.24, 0.78, 1.0) * bokeh * uSediment * step(0.84, seed2) * (0.28 + depth * 0.65);
  }

  // Multi-scale bloom from fluid thickness
  vec3 bl = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.047198;
    vec2 d = vec2(cos(a), sin(a));
    bl += texture2D(uDye, uv + d * uDyeTexel * 7.0).rgb + texture2D(uDye, uv + d * uDyeTexel * 18.0).rgb * 0.7;
  }
  col += bl / 6.0 * vec3(0.10,0.42,0.9) * uBloom * 0.52;

  float vig = 1.0 - smoothstep(0.25, 1.25, length((uv - 0.5) * vec2(asp * 0.8, 1.0)));
  col *= mix(0.42, 1.0, vig);
  if (uDive < 1.0) {
    float d = length(q);
    float wave = d - (uDive - 0.54)*2.5;
    float ring = exp(-abs(wave)*90.0) * smoothstep(0.54,0.62,uDive) * (1.0-smoothstep(0.63,0.98,uDive));
    vec3 distant = vec3(0.002, 0.12, 0.36) * exp(-d*8.0);
    col = mix(distant, col, smoothstep(0.02, 0.48, uDive));
    col += vec3(0.18,0.68,1.0)*ring*0.58;
  }
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (1.5 / 255.0);
  col = col / (1.0 + col * 0.35);
  gl_FragColor = vec4(col, 1.0);
}`;

const mkTransformGLSL = /* glsl */ `
${noiseGLSL}
float easeOut(float x){ return 1.0 - pow(1.0 - clamp(x,0.0,1.0), 3.0); }

vec3 basePos(vec3 p, vec3 n, vec3 origin, vec3 spin, float uForm, float uTime, float uScroll, out float t){
  float stagger = spin.z * 0.32;
  float localF = clamp((uForm - stagger) / max(0.001, 1.0 - stagger), 0.0, 1.0);
  t = mix(easeOut(localF), 1.0, smoothstep(0.95, 1.0, uForm));
  vec3 q = p;
  if (t < 0.999) {
    float inv = 1.0 - t;
    float rx = spin.x * inv;
    float ry = spin.y * inv;
    float cx = cos(rx), sx = sin(rx);
    float cy = cos(ry), sy = sin(ry);
    q.yz = mat2(cx, -sx, sx, cx) * q.yz;
    q.xz = mat2(cy, -sy, sy, cy) * q.xz;
    float sway = sin(uTime * 0.9 + origin.x) * 0.14 * inv;
    q += origin * pow(inv, 1.65) + vec3(sway * 0.6, sway, 0.0);
  }
  float tw = uScroll * 0.04 * q.y;
  float cs = cos(tw), sn = sin(tw);
  q.xz = mat2(cs, -sn, sn, cs) * q.xz;
  return q;
}

float dispField(vec3 p, vec3 n0, float t, float uTime, float uDeform, vec3 uPointer, float uPointerForce, vec3 uClick, float uRipple){
  float faceMask = mix(0.35, 1.0, abs(n0.z));
  float nz = snoise(p * 1.25 + vec3(0.0, 0.0, uTime * 0.09));
  float nz2 = snoise(p * 2.8 - vec3(uTime * 0.14, 0.0, 0.0));
  float d = (nz * 0.014 + nz2 * 0.0035) * uDeform * faceMask * (1.0 + (1.0 - t) * 0.5);
  vec2 dp = p.xy - uPointer.xy;
  d += exp(-dot(dp, dp) * 1.9) * uPointerForce * 0.075 * (0.65 + 0.35 * snoise(p * 2.0 + uTime));
  float r = length(p.xy - uClick.xy);
  float front = uClick.z * 2.6;
  float w = sin((r - front) * 10.0) * exp(-pow(abs(r - front) * 2.4, 2.0)) * exp(-uClick.z * 1.1);
  d += w * 0.065 * uRipple * step(0.0, uClick.z);
  return d;
}
`;

/** Offscreen MK silhouette & active erosion mask rendered at simRes using exact camera + modelMatrix. */
export const mkMaskVert = /* glsl */ `
attribute float aPart; attribute vec3 aOrigin; attribute vec3 aSpin;
uniform sampler2D uVel;
uniform float uLiquid; uniform float uTime; uniform float uForm; uniform float uDeform; uniform float uScroll;
uniform vec3 uPointer; uniform float uPointerForce; uniform vec3 uClick; uniform float uRipple;
varying vec3 vLocalPos; varying vec3 vNormalL; varying vec2 vVel; varying float vForm; varying float vPart;
${mkTransformGLSL}
void main(){
  vec3 n0 = normalize(normal);
  float t;
  vec3 P = basePos(position, n0, aOrigin, aSpin, uForm, uTime, uScroll, t);
  float d0 = dispField(position, n0, t, uTime, uDeform, uPointer, uPointerForce, uClick, uRipple);
  P += n0 * d0;
  vec4 wp = modelMatrix * vec4(P, 1.0);
  vec4 clip = projectionMatrix * viewMatrix * wp;
  vec2 suv = clamp(clip.xy / max(0.0001, clip.w) * 0.5 + 0.5, 0.0, 1.0);
  vec2 vel = texture2D(uVel, suv).xy;
  float eff = max(uLiquid, 1.0 - t);
  if (eff > 0.001) {
    float edgeW = mix(0.25, 1.0, 1.0 - abs(n0.z));
    P.xy += clamp(vel * 0.00024, -0.08, 0.08) * eff * edgeW;
    wp = modelMatrix * vec4(P, 1.0);
    clip = projectionMatrix * viewMatrix * wp;
  }
  vLocalPos = position;
  vNormalL = n0;
  vVel = vel;
  vForm = t;
  vPart = aPart;
  gl_Position = clip;
}`;

export const mkMaskFrag = /* glsl */ `
varying vec3 vLocalPos; varying vec3 vNormalL; varying vec2 vVel; varying float vForm; varying float vPart;
uniform float uLiquid; uniform float uScrollDir; uniform float uTime;
${noiseGLSL}
${erosionGLSL}
void main(){
  float eff = clamp(max(uLiquid, (1.0 - vForm) * 0.62), 0.0, 1.0);
  float E = erosionField(vLocalPos, normalize(vNormalL), vVel, uScrollDir, uTime);
  if (vPart > 0.5 && vPart < 1.5) E = clamp(E + 0.03 * (1.0 - eff), 0.0, 1.0);
  float thr = eff * 1.38 - 0.08;
  float solid = eff <= 0.001 ? 1.0 : smoothstep(thr - 0.11, thr + 0.11, E);
  float activeBand = (eff > 0.01 && eff < 0.99) ? exp(-pow((E - thr) * 8.5, 2.0)) : 0.0;
  float dissolved = 1.0 - solid;
  gl_FragColor = vec4(1.0, activeBand, dissolved, 1.0);
}`;

/** Multi-part sculpted liquid-titanium MK: 6 interlocking architectural shards (0/2) + cyan core channels (1). */
export const monoVert = /* glsl */ `
attribute float aPart; attribute vec3 aOrigin; attribute vec3 aSpin;
uniform sampler2D uVel;
uniform float uLiquid; uniform float uTime; uniform float uForm; uniform float uDeform; uniform float uScroll;
uniform vec3 uPointer; uniform float uPointerForce; uniform vec3 uClick; uniform float uRipple;
varying vec3 vWorldPos; varying vec3 vNormalW; varying float vDisp; varying float vForm;
varying vec3 vLocalPos; varying vec3 vNormalL; varying vec2 vVel; varying float vPart;
${mkTransformGLSL}
void main(){
  vec3 n0 = normalize(normal);
  vec3 tg = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 bt = cross(n0, tg);
  float eps = 0.028;
  float t;
  vec3 P = basePos(position, n0, aOrigin, aSpin, uForm, uTime, uScroll, t);
  float d0 = dispField(position, n0, t, uTime, uDeform, uPointer, uPointerForce, uClick, uRipple);
  float d1 = dispField(position + tg * eps, n0, t, uTime, uDeform, uPointer, uPointerForce, uClick, uRipple);
  float d2 = dispField(position + bt * eps, n0, t, uTime, uDeform, uPointer, uPointerForce, uClick, uRipple);
  vec3 nn = normalize(n0 - (tg * (d1 - d0) + bt * (d2 - d0)) / eps);
  P += n0 * d0;
  vec4 wp = modelMatrix * vec4(P, 1.0);
  vec4 clip = projectionMatrix * viewMatrix * wp;
  vec2 suv = clamp(clip.xy / max(0.0001, clip.w) * 0.5 + 0.5, 0.0, 1.0);
  vec2 vel = texture2D(uVel, suv).xy;
  float eff = max(uLiquid, 1.0 - t);
  if (eff > 0.001) {
    float edgeW = mix(0.25, 1.0, 1.0 - abs(n0.z));
    P.xy += clamp(vel * 0.00024, -0.08, 0.08) * eff * edgeW;
    wp = modelMatrix * vec4(P, 1.0);
    clip = projectionMatrix * viewMatrix * wp;
  }
  vDisp = d0; vForm = t; vPart = aPart;
  vLocalPos = position; vNormalL = n0; vVel = vel;
  vWorldPos = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nn);
  gl_Position = clip;
}`;

export const monoFrag = /* glsl */ `
varying vec3 vWorldPos; varying vec3 vNormalW; varying float vDisp; varying float vForm;
varying vec3 vLocalPos; varying vec3 vNormalL; varying vec2 vVel; varying float vPart;
uniform sampler2D uDye; uniform vec2 uRes; uniform float uRefl; uniform float uRefr; uniform float uBloom; uniform float uTime;
uniform float uLiquid; uniform float uScrollDir; uniform float uDepth; uniform float uIntroSweep;
uniform float uFogFactor; uniform float uAnchorLight; uniform float uRimBoost;
${noiseGLSL}
${erosionGLSL}
${envGLSL}
void main(){
  float eff = clamp(max(uLiquid, (1.0 - vForm) * 0.62), 0.0, 1.0);
  float solid = 1.0;
  float meniscus = 0.0;
  if (eff > 0.001) {
    float E = erosionField(vLocalPos, normalize(vNormalL), vVel, uScrollDir, uTime);
    if (vPart > 0.5 && vPart < 1.5) E = clamp(E + 0.03 * (1.0 - eff), 0.0, 1.0);
    float thr = eff * 1.38 - 0.08;
    solid = smoothstep(thr - 0.11, thr + 0.11, E);
    if (solid < 0.02) discard;
    meniscus = smoothstep(0.02, 0.28, solid) * (1.0 - smoothstep(0.28, 0.65, solid));
  }

  vec3 N = normalize(vNormalW);
  if (!gl_FrontFacing) N = -N;
  float aa = clamp(length(fwidth(N)) * 1.5, 0.0, 0.35);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);

  // Dark smoked obsidian-titanium chassis (0) + stepped precision-milled armor crown (2)
  vec3 chassisTint = mix(vec3(0.010, 0.022, 0.052), vec3(0.004, 0.009, 0.024), uDepth);
  vec3 armorTint = mix(vec3(0.022, 0.048, 0.105), vec3(0.008, 0.020, 0.052), uDepth);
  vec3 baseTint = vPart > 1.5 ? armorTint : chassisTint;

  vec3 satin = studioEnv(normalize(R + vec3(0.0, 0.22, 0.0)));
  vec3 clear = studioEnv(R);
  float F = 0.22 + 0.78 * pow(1.0 - ndv, 3.6);
  float roleRefl = uRefl * uAnchorLight * mix(1.0, 0.56, uDepth);
  vec3 metal = baseTint + (satin * 0.34 + clear * 1.65 * (1.0 - aa)) * F * vec3(0.84, 0.93, 1.0) * roleRefl;

  vec2 suv = gl_FragCoord.xy / uRes;
  vec3 seen = texture2D(uDye, suv + N.xy * 0.04 * uRefr).rgb;
  float band = dot(R, vec3(0.10, 0.19, 0.0)) + dot(vWorldPos.xy, vec2(-0.063, 0.195)) + 0.10 + 0.13 * sin(uTime * 0.24);
  float strip = exp(-band * band * 85.0) + 0.65 * exp(-abs(band - 0.05) * 65.0);
  metal += vec3(0.24, 0.48, 0.76) * strip * (1.0 - aa) * roleRefl * uLightPower;
  float aniso = exp(-pow(abs(dot(R, normalize(vec3(0.28, 0.94, 0.18)))) * 6.5, 2.0)) * (1.0 - aa);
  metal += vec3(0.32, 0.62, 0.92) * aniso * 0.28 * roleRefl * uLightPower;
  float caust = pow(0.5 + 0.5 * sin(vWorldPos.x * 7.5 + uTime * 0.9 + sin(vWorldPos.y * 5.2 - uTime * 0.6)), 6.0);
  metal += vec3(0.22, 0.78, 1.0) * caust * (1.0 - uDepth * 0.88) * (0.20 + 0.35 * (1.0 - ndv)) * uLightPower * uAnchorLight;
  metal += seen * vec3(0.45, 0.88, 1.35) * 0.42 * pow(1.0 - ndv, 1.5) * uRefr * uAnchorLight;

  // Post-assembly travelling studio light sweep across MK facets
  if (uIntroSweep > 0.001 && uIntroSweep < 0.999) {
    float sweepX = mix(-2.2, 2.2, uIntroSweep);
    float sw = exp(-pow((vLocalPos.x - sweepX) * 2.4, 2.0));
    metal += vec3(0.55, 0.90, 1.0) * sw * (0.45 + 0.85 * (1.0 - ndv * 0.5)) * uLightPower;
  }

  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.55, 0.65, 0.8) + ndv * 0.9 + vDisp * 2.0));
  metal += irid * vec3(0.05, 0.12, 0.2) * (1.0 - ndv) * 0.50;
  float bioRim = uRimBoost * (1.0 + 0.35 * uDepth);
  metal += vec3(0.18, 0.86, 1.0) * pow(1.0 - ndv, 3.2) * (vPart > 1.5 ? 0.72 : 0.48) * (1.0 - aa * 0.5) * bioRim;
  float signalRim = pow(1.0 - ndv, 2.5) * smoothstep(0.02, 0.28, vForm) * (1.0 - smoothstep(0.55, 0.92, vForm));
  metal += vec3(0.0, 0.92, 1.0) * signalRim * 0.95;

  // Flush-inlaid bioluminescent cyan core channels (aPart == 1.0)
  if (vPart > 0.5 && vPart < 1.5) {
    float corePulse = 0.80 + 0.20 * sin(uTime * 1.05 + vLocalPos.x * 2.0);
    float depthBoost = (0.78 + 0.38 * uDepth) * uRimBoost;
    vec3 coreCol = vec3(0.02, 0.65, 1.0) * corePulse * depthBoost + vec3(0.70, 0.97, 1.0) * pow(ndv, 1.4) * 0.55;
    metal = mix(metal, coreCol, 0.88);
  }

  metal += vec3(0.0, 0.4, 1.0) * uBloom * 0.035 * pow(1.0 - ndv, 2.0);

  // Transition metallic titanium into refractive midnight-blue water along the eroding shoreline
  vec3 waterEdge = vec3(0.012, 0.062, 0.16) + seen * vec3(0.12, 0.55, 0.85) + vec3(0.26, 0.90, 1.0) * pow(1.0 - ndv, 2.2) * 0.42;
  metal = mix(metal, waterEdge, meniscus * 0.88);

  // Integrate submerged ocean fog for background / distant spatial anchors
  vec3 oceanFog = mix(vec3(0.006, 0.036, 0.105), vec3(0.001, 0.006, 0.018), uDepth);
  metal = mix(metal, oceanFog, clamp(uFogFactor, 0.0, 1.0) * 0.72);

  metal = metal / (1.0 + metal * 0.35);
  float meltFade = 1.0 - smoothstep(0.76, 0.89, uLiquid);
  float alpha = (eff <= 0.001 ? 1.0 : smoothstep(0.02, 0.22, solid)) * meltFade * mix(1.0, 0.78, clamp(uFogFactor, 0.0, 1.0));
  gl_FragColor = vec4(metal, alpha);
}`;
