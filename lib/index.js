// dsh-mobile-adapt node half: no host-side behavior — the entire adaptation
// runs in the browser half (lib/client.js). This file only satisfies the
// official bundle-plugin contract (name/inject/apply).
export const name = "dsh-mobile-adapt";

export const inject = [];

export function apply() {
  // No-op on the host side.
}
