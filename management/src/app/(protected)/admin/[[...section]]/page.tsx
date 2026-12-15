import { renderAdminRoute } from '@/features/navigation/admin-route';
import { adminScreen, extendedAdminTitles } from '@/lib/admin-screens';
import { requireOwnerPage } from '@/lib/server/owner-page';
import type { Metadata } from 'next';

type Props = { params: Promise<{ section?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const parts = (await params).section ?? [];
  const path = ['/admin', ...parts].join('/');
  return { title: adminScreen(path)?.title ?? extendedAdminTitles[parts[0]] ?? 'پنل مدیریت' };
}

export default async function Page({ params }: Props) {
  await requireOwnerPage();
  return renderAdminRoute((await params).section ?? []);
}
