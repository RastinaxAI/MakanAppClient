import { DataView } from '@/components/ui/data-view';
import { number } from '@/lib/formatting';
import type { SubmittedRevision } from '@/lib/personal-class-policy';

export function SubmittedRevisionDetails({ revision }: { revision: SubmittedRevision }) {
  return (
    <div className="nested-block">
      <p>نسخهٔ ارسالی {number(revision.revisionNumber)}</p>
      <DataView
        value={{
          submittedAtUtc: revision.submittedAtUtc,
          submittedByUserId: revision.submittedByUserId,
          ...revision.details,
        }}
      />
    </div>
  );
}
