import { redirect, RedirectType } from 'next/navigation';
import { ContactsPage } from '@/features/personal/messaging/contacts';
import { inboxReturnPath, newMessagePath } from '@/features/personal/messaging/inbox-model';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { from } = await searchParams;
  const inbox = typeof from === 'string' ? inboxReturnPath(from) : null;
  if (inbox) redirect(newMessagePath(inbox), RedirectType.replace);
  return <ContactsPage />;
}
