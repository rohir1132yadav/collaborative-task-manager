const TOKEN_KEY = "ctm_token";

export const saveToken = (token: string) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
};

export const loadToken = () => localStorage.getItem(TOKEN_KEY) ?? undefined;

export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

