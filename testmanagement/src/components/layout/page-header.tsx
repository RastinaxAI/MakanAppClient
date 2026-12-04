'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { adminScreen } from '@/lib/admin-screens';
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  parent?: { href: string; label: string };
}) {
  const path = usePathname();
  const screen = adminScreen(path);
  const root = !path.split('/')[3];
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setSlot(document.getElementById('staff-page-actions'));
  }, []);
  return (
    <div className="page-header">
      <div>
        <h1>{root ? (screen?.title ?? title) : title}</h1>
        <p>{root ? (screen?.description ?? description) : description}</p>
      </div>
      {action &&
        (root && slot ? (
          createPortal(<div className="staff-primary-action page-actions">{action}</div>, slot)
        ) : !root ? (
          <div className="page-actions">{action}</div>
        ) : null)}
    </div>
  );
}
