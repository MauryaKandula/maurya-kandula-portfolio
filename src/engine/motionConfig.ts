import { params } from "./params";

/**
 * Central animation and pacing configuration for MAURYA / ZERO.
 * Derived targets keep transitions deliberate, physically damped, and non-jittery
 * while preserving immediate pointer responsiveness.
 */
export const MOTION = {
  entrance: {
    duration: 2.1,
    delay: 0.15,
    ease: "power3.out",
    sessionKey: "mz-intro-done",
  },
  heroTypography: {
    duration: 1.15,
    stagger: 0.095,
    ease: "power3.out",
  },
  projectReveal: {
    duration: 1.0,
    y: 36,
    ease: "power3.out",
  },
  sectionTransition: {
    duration: 1.45,
    ease: "power2.inOut",
  },
  routeTransition: {
    duration: 0.85,
    ease: "power2.out",
  },
  camera: {
    settleSeconds: 1.9,
    scrollLerpRate: 2.1,
    parallax: 0.34,
  },
  magnetic: {
    responseMs: 260,
    k: 110,
    c: 21,
    maxOffsetX: 7,
    maxOffsetY: 5,
    radius: 34,
  },
  cursor: {
    smoothingMs: 115,
    k: 190,
    c: 27,
    scaleK: 170,
    scaleC: 24,
  },
  textDistortion: {
    k: 110,
    c: 19,
    maxX: 16,
    maxY: 11,
    maxSkew: 6,
    radius: 175,
  },
  ambient: {
    rotationPeriodSec: 34,
    deformationCycleSec: 11.5,
  },
  monogram: {
    rotK: 36,
    rotC: 12,
    ptrK: 88,
    ptrC: 18,
    forceK: 46,
    forceC: 13,
    scrollFullTurns: 1, // Complete 360-degree (2π rad) vertical Y-axis rotation across scroll
  },
} as const;

/** Global duration multiplier linked to the dev panel's Animation Duration slider. */
export function motionDuration(baseSeconds: number): number {
  return baseSeconds * params.animation.duration;
}
