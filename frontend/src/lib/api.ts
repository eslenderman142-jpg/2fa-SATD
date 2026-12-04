import { showErrorToast } from '../components/ui/Toast';

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

const TOKEN_STORAGE_KEY = 'satd_token';
const USER_STORAGE_KEY = 'satd_user';

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function getApiBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL;
  if (!url || typeof url !== 'string' || !url.trim()) {
    throw new Error(
      'Error de configuración: falta la variable de entorno VITE_API_URL en el frontend.',
    );
  }
  return url.trim().replace(/\/+$/, '');
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredSession(token: string, userJson: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, userJson);
}

export function getStoredUserRaw(): string | null {
  return localStorage.getItem(USER_STORAGE_KEY);
}

export function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

interface ApiFetchOptions extends RequestInit {
  suppressErrorToast?: boolean;
  skipAuthRedirect?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const token = getStoredToken();
  const { suppressErrorToast = false, skipAuthRedirect = false, headers, ...rest } = options;

  const finalHeaders = new Headers(headers);
  if (!finalHeaders.has('Content-Type') && rest.body !== undefined) {
    finalHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    finalHeaders.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...rest,
      headers: finalHeaders,
    });
  } catch {
    const message = 'No se pudo conectar con el servidor. Verifique la red o el backend.';
    if (!suppressErrorToast) {
      showErrorToast(message);
    }
    throw new ApiError(0, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const serverMessage =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Ocurrió un error al procesar la solicitud.';

    if (response.status === 401 && !skipAuthRedirect) {
      clearStoredSession();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
      throw new ApiError(401, serverMessage);
    }

    if (!suppressErrorToast) {
      showErrorToast(serverMessage);
    }

    throw new ApiError(response.status, serverMessage);
  }

  return payload as T;
}
