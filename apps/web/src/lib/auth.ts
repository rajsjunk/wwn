import { createAuth, type Auth } from "@wwn/auth/server";

let authInstance: Auth | null = null;

export function getAuth(): Auth {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}

/** @deprecated Use getAuth() — kept for route handlers */
export const auth = new Proxy({} as Auth, {
  get(_target, prop) {
    return Reflect.get(getAuth(), prop);
  },
});
