import type {
  BookDetails,
  BookListResponse,
  LinksResponse,
  SearchResponse,
  TopicsResponse,
} from '@/types';

export const API_BASE_URL = 'https://bytebound-five.vercel.app';

const TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...init?.headers,
      },
    });

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const body = (await response.json()) as { message?: string };
        if (body?.message) message = body.message;
      } catch {}
      throw new ApiError(message, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.');
    }
    throw new ApiError('Could not reach ByteBound. Check your connection.');
  } finally {
    clearTimeout(timeout);
  }
}

function topicsParam(topics?: string[]) {
  return topics && topics.length > 0 ? `topics=${encodeURIComponent(topics.join(','))}` : '';
}

export const api = {
  getTopics() {
    return request<TopicsResponse>('/v1/books/topics');
  },

  discover(topics: string[], format?: string, language?: string) {
    const params = [topicsParam(topics)];
    if (format) params.push(`format=${encodeURIComponent(format)}`);
    if (language) params.push(`language=${encodeURIComponent(language)}`);
    const query = params.filter(Boolean).join('&');
    return request<BookListResponse>(`/v1/books/discover${query ? `?${query}` : ''}`);
  },

  trending(topics?: string[], format?: string, language?: string) {
    const params = [topicsParam(topics)];
    if (format) params.push(`format=${encodeURIComponent(format)}`);
    if (language) params.push(`language=${encodeURIComponent(language)}`);
    const query = params.filter(Boolean).join('&');
    return request<BookListResponse>(`/v1/books/trending${query ? `?${query}` : ''}`);
  },

  recommendations(topics?: string[], format?: string, language?: string) {
    const params = [topicsParam(topics)];
    if (format) params.push(`format=${encodeURIComponent(format)}`);
    if (language) params.push(`language=${encodeURIComponent(language)}`);
    const query = params.filter(Boolean).join('&');
    return request<BookListResponse>(`/v1/books/recommendations${query ? `?${query}` : ''}`);
  },

  search(q: string, page = 1, format?: string, language?: string) {
    const params = [`q=${encodeURIComponent(q)}`, `page=${page}`];
    if (format) params.push(`format=${encodeURIComponent(format)}`);
    if (language) params.push(`language=${encodeURIComponent(language)}`);
    return request<SearchResponse>(`/v1/books/search?${params.join('&')}`);
  },

  getBook(md5: string) {
    return request<BookDetails>(`/v1/books/${encodeURIComponent(md5)}`);
  },

  getLinks(md5: string, type?: 'ipfs' | 'fast' | 'slow') {
    const query = type ? `?type=${type}` : '';
    return request<LinksResponse>(`/v1/links/${encodeURIComponent(md5)}${query}`);
  },
};

export function coverUrl(md5: string) {
  return `${API_BASE_URL}/v1/books/${encodeURIComponent(md5)}/cover`;
}