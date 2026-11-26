declare const process: { env?: Record<string, string | undefined> } | undefined;

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export const API_BASE_URL =
  process?.env?.NEXT_PUBLIC_API_BASE_URL ||
  'https://be-social-media-api-production.up.railway.app';

export const TOKEN_STORAGE_KEY = 'sociality_auth_token_v1';
export const USER_STORAGE_KEY = 'sociality_auth_user_v1';
export const SAVED_IDS_CACHE_KEY = 'sociality_saved_ids_v1';

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;

  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  try {
    const response = await fetch(url, { ...options, headers });
    const contentType = response.headers.get('content-type');
    const json =
      contentType && contentType.includes('application/json')
        ? await response.json()
        : null;

    if (!response.ok || (json && json.success === false)) {
      const errorMsg =
        json?.message ||
        json?.error ||
        (response.status === 401
          ? 'Sesi berakhir. Silakan login kembali.'
          : response.status === 429
          ? 'Terlalu banyak permintaan. Coba sebentar lagi.'
          : `Terjadi kesalahan (${response.status})`);
      throw new ApiError(errorMsg, response.status, json?.data || null);
    }

    return json as ApiResponse<T>;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError('Gagal terhubung ke server. Periksa koneksi internet Anda.', 0);
  }
}
