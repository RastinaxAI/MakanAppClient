import { redirect, RedirectType } from 'next/navigation';
import { ContactsPage } from '@/features/personal/messaging/contacts';
import { inboxReturnPath, newMessagePath } from '@/features/personal/messaging/inbox-model';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[]; person?: string | string[] }>;
}) {
  const { from, person } = await searchParams;
  const inbox = typeof from === 'string' ? inboxReturnPath(from) : null;
  // Search results carry a selected person. Let the contact view validate and display it.
  if (inbox && (typeof person !== 'string' || !person))
    redirect(newMessagePath(inbox), RedirectType.replace);
  return <ContactsPage />;
}
