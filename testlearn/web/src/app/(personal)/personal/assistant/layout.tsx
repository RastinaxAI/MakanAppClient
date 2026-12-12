import type { ReactNode } from 'react';
import { AssistantPage } from '@/features/personal/assistant/workspace';

export default function AssistantLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AssistantPage />
      {children}
    </>
  );
}
