'use server';

import { auth } from '@/auth/auth';
import { TRoles } from '@/auth/roles';
import { BetterAuthError } from 'better-auth';

export async function SignUpAction({
  email,
  name,
  password,
  role = 'user',
}: {
  email: string;
  name: string;
  password: string;
  role: Exclude<TRoles, 'admin'>;
}) {
  try {
    const user = await auth.api.createUser({
      body: {
        email,
        name,
        password,
        role,
      },
    });
    return { data: user, error: null };
  } catch (error) {
    return { data: null, error: error as BetterAuthError };
  }
}
