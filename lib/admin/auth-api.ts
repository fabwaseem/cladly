import "server-only";

import { auth } from "@/lib/auth";

export function adminAuthHeaders(request: Request): Headers {
  return new Headers(request.headers);
}

export async function callAdminApi<T>(
  request: Request,
  call: (headers: Headers) => Promise<T>,
): Promise<T> {
  return call(adminAuthHeaders(request));
}

export { auth };
