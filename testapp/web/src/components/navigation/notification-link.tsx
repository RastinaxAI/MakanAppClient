import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bell } from '@/components/ui/icons';
import { text_9f2a436a61f3 } from '@/content/fa';

export function NotificationLink() {
  return (
    <Button asChild size="icon" variant="ghost">
      <Link href="/personal/notifications" aria-label={text_9f2a436a61f3}>
        <Bell size={22} aria-hidden="true" />
      </Link>
    </Button>
  );
}
