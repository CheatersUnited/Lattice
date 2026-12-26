import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { H3Event } from "h3";
import { FetchError } from "ofetch";

interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

const accessCookie = "access";
const refreshCookie = "refresh";
const loginCookie = "login";
const loginLifetime = 600;
const sessionLifetime = 60 * 24 * 60 * 60;
const accessMargin = 30;
const requestTimeout = 10_000;

export function startLogin(event: H3Event): { state: string; challenge: string } {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  setCookie(event, loginCookie, `${state}.${verifier}`, cookieOptions(loginLifetime));
  return { state, challenge: createHash("sha256").update(verifier).digest("base64url") };
}

export function finishLogin(event: H3Event, state: string): string | null {
  const [expected = "", verifier = ""] = (getCookie(event, loginCookie) ?? "").split(".");
  deleteCookie(event, loginCookie, cookieOptions(0));
  const matches =
    expected !== "" && expected.length === state.length && timingSafeEqual(Buffer.from(expected), Buffer.from(state));
  return matches ? verifier : null;
}

export async function redeemCode(event: H3Event, code: string, verifier: string) {
  const tokens = await send<Tokens>("/v1/auth/token", "POST", { code, verifier, device: "Hexolium website" });
  keep(event, tokens);
}

export function hasSession(event: H3Event): boolean {
  return Boolean(getCookie(event, accessCookie) || getCookie(event, refreshCookie));
}

export function endSession(event: H3Event) {
  deleteCookie(event, accessCookie, cookieOptions(0));
  deleteCookie(event, refreshCookie, cookieOptions(0));
}

export async function callNucleus<Result>(event: H3Event, path: string, method = "GET", body?: object): Promise<Result> {
  const access = getCookie(event, accessCookie);
  if (access) {
    try {
      return await send<Result>(path, method as "GET", body, access);
    } catch (error) {
      if (statusOf(error) !== 401) {
        throw toProblem(error);
      }
    }
  }

  const renewed = await renew(event);
  try {
    return await send<Result>(path, method as "GET", body, renewed);
  } catch (error) {
    throw toProblem(error);
  }
}

export function requireSameOrigin(event: H3Event) {
  const { siteUrl } = useRuntimeConfig().public;
  if (getHeader(event, "origin") !== new URL(siteUrl).origin) {
    throw createError({ statusCode: 403, message: "This request came from another website." });
  }
}

async function renew(event: H3Event): Promise<string> {
  const refreshToken = getCookie(event, refreshCookie);
  if (!refreshToken) {
    throw createError({ statusCode: 401, message: "Sign in to continue." });
  }

  try {
    const tokens = await send<Tokens>("/v1/auth/refresh", "POST", { refreshToken });
    keep(event, tokens);
    return tokens.accessToken;
  } catch (error) {
    if (statusOf(error) === 401) {
      endSession(event);
    }

    throw toProblem(error);
  }
}

function send<Result>(path: string, method: "GET" | "POST" | "DELETE", body?: object, access?: string): Promise<Result> {
  return $fetch<unknown>(path, {
    baseURL: useRuntimeConfig().nucleusUrl,
    method,
    body,
    headers: access ? { Authorization: `Bearer ${access}` } : undefined,
    timeout: requestTimeout,
    retry: false,
  }) as Promise<Result>;
}

function keep(event: H3Event, tokens: Tokens) {
  setCookie(event, accessCookie, tokens.accessToken, cookieOptions(tokens.expiresIn - accessMargin));
  setCookie(event, refreshCookie, tokens.refreshToken, cookieOptions(sessionLifetime));
}

function cookieOptions(maxAge: number) {
  const secure = useRuntimeConfig().public.siteUrl.startsWith("https:");
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}

function statusOf(error: unknown): number {
  return error instanceof FetchError ? (error.statusCode ?? 0) : 0;
}

function toProblem(error: unknown) {
  const message = error instanceof FetchError ? error.data?.message : undefined;
  return createError({ statusCode: statusOf(error) || 502, message: message ?? "The server could not be reached." });
}
