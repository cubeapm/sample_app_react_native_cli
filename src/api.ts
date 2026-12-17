import {BACKEND_URL} from './config';

export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
};

export type Order = {orderId: string; amount: number};

/** The backend answered with a non-2xx status. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(`HTTP ${status}: ${message}`);
    this.name = 'ApiError';
  }
}

// A short timeout so the "timeout" scenario fails quickly.
const TIMEOUT_MS = 5000;

async function send(url: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {...init, signal: controller.signal});
    const text = await response.text();
    if (!response.ok) {
      let message = text;
      try {
        message = JSON.parse(text).error ?? text;
      } catch {}
      throw new ApiError(response.status, message);
    }
    return JSON.parse(text);
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error(`timed out after ${TIMEOUT_MS} ms`);
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  products: () => send(`${BACKEND_URL}/products`) as Promise<Product[]>,

  product: (id: number) => send(`${BACKEND_URL}/products/${id}`) as Promise<Product>,

  checkout: (cart: Map<Product, number>) =>
    send(`${BACKEND_URL}/checkout`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        items: [...cart].map(([product, quantity]) => ({productId: product.id, quantity})),
      }),
    }) as Promise<Order>,

  /** GET a path on the backend, e.g. "/status/500". */
  backend: (path: string) => send(BACKEND_URL + path),

  /** GET any URL. */
  get: (url: string) => send(url),
};
