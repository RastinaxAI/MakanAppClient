import { ApiError } from '@/lib/api/errors';

/** Call for an already scoped, validated read. Access errors revoke the cached view. */
export function isTransientReadError(error: unknown) {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500);
}
