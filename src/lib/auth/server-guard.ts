import { getCurrentUserSession, type UserSession } from '@/lib/auth/session';

export type AuthenticatedSession = Omit<UserSession, 'userId'> & {
  userId: string;
};

export type GuardResult =
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; error: string };

const UNAUTHORIZED_ERROR = 'Unauthorized: Silakan login terlebih dahulu.';
const FORBIDDEN_ERROR =
  'Forbidden: Anda tidak memiliki izin untuk melakukan tindakan ini.';

/**
 * Memastikan pemanggil Server Action sudah login via Clerk.
 * Menggunakan `getCurrentUserSession()` yang memanggil `auth()` & `currentUser()`
 * dari `@clerk/nextjs/server`.
 */
export async function requireAuthUser(): Promise<GuardResult> {
  const session = await getCurrentUserSession();

  if (!session.userId) {
    return {
      ok: false,
      error: UNAUTHORIZED_ERROR
    };
  }

  return {
    ok: true,
    session: {
      ...session,
      userId: session.userId
    }
  };
}

/**
 * Memastikan pemanggil Server Action sudah login dan memiliki salah satu role yang diizinkan.
 * Role dinormalisasi (trim + lowercase) dan dibaca dari `sessionClaims.metadata.role`
 * dengan fallback ke `user.publicMetadata.role` (konsisten dengan middleware & admin pages).
 */
export async function requireRole(
  allowedRoles: readonly string[]
): Promise<GuardResult> {
  const authResult = await requireAuthUser();
  if (!authResult.ok) {
    return authResult;
  }

  const normalizedRole = (authResult.session.role ?? '').trim().toLowerCase();
  const normalizedAllowed = allowedRoles.map((r) => r.trim().toLowerCase());

  if (!normalizedRole || !normalizedAllowed.includes(normalizedRole)) {
    return {
      ok: false,
      error: FORBIDDEN_ERROR
    };
  }

  return authResult;
}
