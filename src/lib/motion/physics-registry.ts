/**
 * The physics body count — the typed accessor behind the debug overlay's third readout (D-14).
 *
 * Roadmap criterion 5 requires the instrumentation overlay to report a physics body count now, even
 * though the pile engine does not exist until Phase 5. Declaring the count here — as a typed accessor
 * that answers zero today — is what lets that engine register into it later without a contract
 * change. The value becomes non-zero only when the pile engine registers.
 *
 * Directive-free and import-free on purpose, and deliberately **not** in the client provider: if the
 * count lived in the provider, Phase 5's pile engine would have to import the provider to register
 * into it, dragging the whole motion layer into a module about physics. Keeping it isomorphic means a
 * CommonJS probe can also require it in process without loading React, a tween engine or a stylesheet.
 */

/** The count this phase declares: no engine has registered yet, and that is by design. */
export const PHASE_3_PHYSICS_BODY_COUNT = 0

/** The module-scope count, seeded from the declared constant so the reason is visible. */
let physicsBodyCount: number = PHASE_3_PHYSICS_BODY_COUNT

/** The live physics body count. Zero until the pile engine registers into this module. */
export function getPhysicsBodyCount(): number {
  return physicsBodyCount
}

/** Register the live physics body count. Phase 5's pile engine is the caller. */
export function setPhysicsBodyCount(count: number): void {
  physicsBodyCount = count
}
