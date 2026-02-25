import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { axiosInstance } from '../axios';

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<typeof import('axios')>();
  const mockAxiosInstance = vi.fn(() => Promise.resolve({ data: 'success' }));
  (mockAxiosInstance as any).interceptors = {
    request: { use: vi.fn(), eject: vi.fn() },
    response: { use: vi.fn(), eject: vi.fn() },
  };
  (mockAxiosInstance as any).post = vi.fn();
  return {
    ...actual,
    default: {
      ...actual.default,
      create: vi.fn().mockReturnValue(mockAxiosInstance),
      post: vi.fn(),
    },
  };
});

describe('Axios Interceptor', () => {
  it('should attempt to refresh token on 401 error', async () => {
    const mockResponseError = {
      response: { status: 401 },
      config: { _retry: false },
    };

    const errorHandler = (axiosInstance.interceptors.response.use as any).mock.calls[0][1];

    const axiosPostSpy = vi.spyOn(axios, 'post').mockResolvedValue({});
    

    await errorHandler(mockResponseError);

    expect(axiosPostSpy).toHaveBeenCalledWith(
      expect.stringContaining('/auth/refresh'),
      {},
      expect.objectContaining({ withCredentials: true })
    );
  });
});
