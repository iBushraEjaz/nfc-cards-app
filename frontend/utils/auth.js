import Cookies from "js-cookie";

const TOKEN_KEY = "token";

export const saveToken = (token) =>
  Cookies.set(TOKEN_KEY, token, { expires: 1, sameSite: "strict" });

export const clearToken = () => Cookies.remove(TOKEN_KEY);

export const getToken = () => Cookies.get(TOKEN_KEY);

/** Decode JWT payload without a library — no signature verification needed client-side */
export const getTokenPayload = () => {
  const token = getToken();
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

export const getRole = () => getTokenPayload()?.role ?? null;

export const isLoggedIn = () => !!getToken();
