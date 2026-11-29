import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { text_9f2a436a61f3 } from '@/content/fa';

export function NotificationLink() {
  return (
    <Button asChild size="icon" variant="secondary">
      <Link href="/personal/notifications" aria-label={text_9f2a436a61f3}>
        <FigmaIcon name="bell" size={22} />
      </Link>
    </Button>
  );
}
