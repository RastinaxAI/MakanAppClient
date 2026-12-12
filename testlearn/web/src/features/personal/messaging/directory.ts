import * as uiText from '@/content/fa';
import type { components } from '@/generated/api/schema';
import { latinDigits } from '@/lib/formatting';
import { ApiError } from '@/lib/api/errors';
import type { ApiRequestInit } from '@/lib/api/client';
import type { ClientRequestScope } from '@/lib/client-surface';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

export function groupContactsByInitial<T extends { name: string }>(rows: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const first = Array.from(row.name.trim().normalize('NFC'))[0] ?? '#';
    const letter = /\p{L}/u.test(first) ? first.toLocaleUpperCase('fa-IR') : '#';
    const group = groups.get(letter) ?? [];
    group.push(row);
    groups.set(letter, group);
  }
  return [...groups].map(([letter, contacts]) => ({ letter, contacts }));
}

/** Both the contact profile and the new-message picker use this account-scoped command. */
export async function startPersonalConversation(
  call: <T>(path: string, init?: ApiRequestInit & { scope?: ClientRequestScope }) => Promise<T>,
  targetUserId: string,
) {
  const result = await call<components['schemas']['DirectConversationResult']>(
    '/api/v1/conversations/direct',
    {
      method: 'POST',
      scope: 'account',
      expectedStatus: [200, 201],
      body: JSON.stringify({ targetUserId, scope: 'Personal' }),
    },
  );
  if (
    result.otherParticipant.userId !== targetUserId ||
    result.type !== 'Direct' ||
    result.scope !== 'Personal' ||
    result.organizationId !== null
  )
    throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
  return result;
}
export function resolvePersonInput(input: string): components['schemas']['ResolvePersonCommand'] {
  const value = latinDigits(input).trim();
  if (/^[+\d\s()-]+$/.test(value)) {
    const dialed = value.replace(/[\s()-]/g, '').replace(/^00/, '+');
    const phone = dialed.startsWith('+')
      ? parsePhoneNumberFromString(dialed, { extract: false })
      : /^09\d{9}$/.test(dialed)
        ? parsePhoneNumberFromString(dialed, { defaultCountry: 'IR', extract: false })
        : undefined;
    if (!phone?.isValid()) throw new Error(uiText.text_33698387f1a0);
    return { username: null, phoneNumber: phone.number };
  }
  const username = value.replace(/^@/, '');
  if (!/^[a-zA-Z0-9._]{3,32}$/.test(username)) throw new Error(uiText.text_ed1379baea73);
  return { username, phoneNumber: null };
}
