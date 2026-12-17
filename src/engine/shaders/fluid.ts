/* GLSL for the GPU fluid solver (incompressible Navier-Stokes on a staggered-free collocated grid):
   advection -> forces -> vorticity confinement -> viscosity -> divergence -> Jacobi pressure -> projection. */

export const simVert = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform vec2 texelSize;
void main(){
  vUv = position.xy * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const advectionFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uVelocity; uniform sampler2D uSource;
uniform vec2 texelSize; uniform float dt; uniform float dissipation; uniform float maxValue;
void main(){
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 r = texture2D(uSource, coord) / (1.0 + dissipation * dt);
  gl_FragColor = min(r, vec4(maxValue));
}`;

export const divergenceFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uVelocity;
void main(){
  float L = texture2D(uVelocity, vL).x; float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y; float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

export const curlFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uVelocity;
void main(){
  float L = texture2D(uVelocity, vL).y; float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x; float B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

export const vorticityFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curlStrength; uniform float dt;
void main(){
  float L = texture2D(uCurl, vL).x; float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x; float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curlStrength * C; force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
  gl_FragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`;

/** One damped-Jacobi-style diffusion step: v <- mix(v, avg(neighbours), k). */
export const viscosityFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uVelocity; uniform float k;
void main(){
  vec2 c = texture2D(uVelocity, vUv).xy;
  vec2 a = 0.25 * (texture2D(uVelocity, vL).xy + texture2D(uVelocity, vR).xy + texture2D(uVelocity, vT).xy + texture2D(uVelocity, vB).xy);
  gl_FragColor = vec4(mix(c, a, k), 0.0, 1.0);
}`;

export const pressureFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main(){
  float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
  float div = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`;

export const gradientFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main(){
  float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
  vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
  gl_FragColor = vec4(v, 0.0, 1.0);
}`;

export const clearFrag = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTexture; uniform float value;
void main(){ gl_FragColor = value * texture2D(uTexture, vUv); }`;

export const splatFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uTarget; uniform float aspect; uniform vec3 color; uniform vec2 point; uniform float radius;
void main(){
  vec2 p = vUv - point; p.x *= aspect;
  vec3 s = exp(-dot(p, p) / radius) * color;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
}`;

/** Divergence-free ambient flow from an analytic stream function (v = curl psi) => autonomous, never-repeating drift. */
export const ambientFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uVelocity; uniform float uTime; uniform float uAmbient; uniform float uTurb; uniform float aspect; uniform float dt;
vec2 psiGrad(vec2 p, vec2 k, float w, float ph, float a){
  float c = cos(dot(k, p) + w * uTime + ph);
  return a * k * c; // (dpsi/dx, dpsi/dy)
}
void main(){
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  vec2 g = vec2(0.0);
  g += psiGrad(p, vec2(2.1, 1.3), 0.09, 0.0, 1.0) * 0.55 * uAmbient;
  g += psiGrad(p, vec2(-1.4, 2.6), -0.07, 1.7, 1.0) * 0.45 * uAmbient;
  g += psiGrad(p, vec2(5.3, -4.1), 0.18, 0.6, 1.0) * 0.16 * uTurb;
  g += psiGrad(p, vec2(-7.7, 6.2), -0.21, 2.9, 1.0) * 0.09 * uTurb;
  g += psiGrad(p, vec2(11.9, 9.3), 0.32, 4.1, 1.0) * 0.045 * uTurb;
  vec2 f = vec2(g.y, -g.x);
  vec2 v = texture2D(uVelocity, vUv).xy + f * 24.0 * dt;
  gl_FragColor = vec4(v, 0.0, 1.0);
}`;

/** Injects bounded tangential ocean shear during MK dissolution and local convergence pull on reconstruction. */
export const absorbVelFrag = /* glsl */ `
varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
uniform sampler2D uVelocity; uniform sampler2D uMkMask;
uniform float uMode; uniform float uStrength; uniform float uScrollDir;
uniform vec2 uMkCenter; uniform float uTime; uniform float aspect; uniform float dt;
void main(){
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vec3 mask = texture2D(uMkMask, vUv).rgb;
  float ml = texture2D(uMkMask, vL).r;
  float mr = texture2D(uMkMask, vR).r;
  float mt = texture2D(uMkMask, vT).r;
  float mb = texture2D(uMkMask, vB).r;
  vec2 maskGrad = vec2(mr - ml, mt - mb);
  if (uMode > 0.0) {
    float band = clamp(mask.g * 1.4 + mask.b * 0.45, 0.0, 1.0);
    vec2 lateral = vec2(sin(vUv.y * 14.0 + uTime * 1.8) * 165.0, -uScrollDir * 235.0);
    vec2 shear = vec2(-maskGrad.y, maskGrad.x) * 200.0;
    vel += (lateral + shear) * band * uStrength * dt * 6.5;
  } else if (uMode < 0.0) {
    vec2 toCenter = vec2((uMkCenter.x - vUv.x) * aspect, uMkCenter.y - vUv.y);
    float dist = length(toCenter) + 0.0001;
    float halo = exp(-dist * dist * 16.0) * (1.0 - mask.r * 0.6);
    vec2 pull = (toCenter / dist * 145.0 + maskGrad * 210.0) * halo;
    vel += pull * uStrength * dt * 5.0;
  }
  gl_FragColor = vec4(clamp(vel, -900.0, 900.0), 0.0, 1.0);
}`;

/** Deposits midnight-blue titanium concentration along eroding MK edges and consumes it on emergence. */
export const absorbInkFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uInk; uniform sampler2D uMkMask;
uniform float uDeposit; uniform float uConsume; uniform float uDecay; uniform float dt;
void main(){
  vec4 ink = texture2D(uInk, vUv);
  vec3 mask = texture2D(uMkMask, vUv).rgb;
  if (uDeposit > 0.0) {
    ink.r += (mask.g * 1.15 + mask.b * 0.28) * uDeposit * dt * 4.2;
    ink.g += mask.g * uDeposit * dt * 3.8;
  }
  if (uConsume > 0.0) {
    float take = mask.r * uConsume * dt * 3.6;
    ink.r = max(0.0, ink.r - take);
    ink.g = max(0.0, ink.g - take * 1.2);
  }
  ink.rg /= (1.0 + uDecay * dt);
  gl_FragColor = vec4(clamp(ink.r, 0.0, 1.25), clamp(ink.g, 0.0, 1.0), 0.0, 1.0);
}`;
