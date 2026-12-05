import type { NextRequest } from 'next/server';

export interface CronAuthOptions {
  allowQuerySecret?: boolean;
}

/**
 * Validasi otorisasi endpoint cron/queue.
 * Fail-closed pada production apabila CRON_SECRET belum dikonfigurasi.
 */
export function isCronAuthorized(
  request: NextRequest,
  options: CronAuthOptions = {}
): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();

  if (!cronSecret) {
    return process.env.NODE_ENV !== 'production';
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }

  if (options.allowQuerySecret) {
    const querySecret = request.nextUrl.searchParams.get('secret');
    if (querySecret && querySecret === cronSecret) {
      return true;
    }
  }

  return false;
}
