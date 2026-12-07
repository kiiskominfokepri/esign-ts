import { afterEach, describe, expect, it, vi } from 'vitest';
import { FetchHttpClient } from '../../src/client/FetchHttpClient.js';
import { ApiError } from '../../src/errors/ApiError.js';

describe('FetchHttpClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('classifies its own abort as a timeout with cause preserved', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: unknown, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('This operation was aborted', 'AbortError'));
            });
          }),
      ),
    );

    const client = new FetchHttpClient('user', 'pass', 10);
    const error = await client
      .request('GET', 'https://esign.test/slow')
      .then(
        () => null,
        (err: unknown) => err,
      );

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.message).toBe('HTTP request timed out');
    expect(apiError.httpStatus).toBe(0);
    expect(apiError.isTimeout).toBe(true);
    expect(apiError.getIsTimeout()).toBe(true);
    expect(apiError.cause).toBeDefined();
  });

  it('does not mark ordinary network failures as timeouts', async () => {
    const networkError = new TypeError('fetch failed');
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(networkError)));

    const client = new FetchHttpClient('user', 'pass', 1_000);
    const error = await client
      .request('GET', 'https://esign.test/down')
      .then(
        () => null,
        (err: unknown) => err,
      );

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.message).toBe('HTTP request failed: fetch failed');
    expect(apiError.isTimeout).toBe(false);
    expect(apiError.cause).toBe(networkError);
  });
});
