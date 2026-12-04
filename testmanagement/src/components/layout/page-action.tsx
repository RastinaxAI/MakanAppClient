'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';

export function StaffPageAction({ children }: { children: React.ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const root = !usePathname().split('/')[3];
  useEffect(() => {
    setSlot(document.getElementById('staff-page-actions'));
  }, []);
  const action = <div className="staff-primary-action">{children}</div>;
  return root ? slot && createPortal(action, slot) : action;
}
