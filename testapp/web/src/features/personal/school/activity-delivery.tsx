'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import { useAcademicScope } from './academic-scope';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { usePersonalApi } from '../provider';
import { base } from './shared';
import s from './official-spaces.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForActivityDeliveryStatus = {
  text_7e774d827d0c: defaultInterfaceCopy.text_7e774d827d0c,
  text_cbffec0216d9: defaultInterfaceCopy.text_cbffec0216d9,
  text_f45e2124d2b3: defaultInterfaceCopy.text_f45e2124d2b3,
};
const interfaceCopyForDeliveryLookup1 = {
  text_131283425e90: defaultInterfaceCopy.text_131283425e90,
  text_41483c9e8785: defaultInterfaceCopy.text_41483c9e8785,
  text_50eee55c9937: defaultInterfaceCopy.text_50eee55c9937,
  text_74c4a12d53da: defaultInterfaceCopy.text_74c4a12d53da,
  text_872445576c9b: defaultInterfaceCopy.text_872445576c9b,
  text_cd8457762e8c: defaultInterfaceCopy.text_cd8457762e8c,
  text_f6a1af6f6496: defaultInterfaceCopy.text_f6a1af6f6496,
};

type S = components['schemas'];
export function ActivityDeliveryStatus({
  classId,
  kind,
  sourceVersionId,
}: {
  classId: string;
  kind: S['AcademicActivityKind'];
  sourceVersionId?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForActivityDeliveryStatus);

  const scope = useAcademicScope();
  if (scope.personal) return null;
  return (
    <section className={uiClass(s.panel)} aria-label={uiText.text_f45e2124d2b3}>
      <header className={uiClass(s.heading)}>
        <h2>{uiText.text_f45e2124d2b3}</h2>
      </header>
      {sourceVersionId ? (
        <DeliveryLookup classId={classId} kind={kind} sourceVersionId={sourceVersionId} />
      ) : (
        <p>{uiText.text_cbffec0216d9}</p>
      )}
      <Button variant="outline" asChild>
        <Link href={`${base}/classes/${classId}`}>{uiText.text_7e774d827d0c}</Link>
      </Button>
    </section>
  );
}
function DeliveryLookup({
  classId,
  kind,
  sourceVersionId,
}: {
  classId: string;
  kind: S['AcademicActivityKind'];
  sourceVersionId: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForDeliveryLookup1);

  const q = usePersonalApi<S['AcademicActivityDeliveryResult'][]>(
    `/api/v1/organization/classes/${classId}/official-spaces/activities?` +
      new URLSearchParams({ kind, sourceVersionId }),
    { poll: 5000 },
  );
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (!q.data.length) return <EmptyState title={uiText.text_131283425e90} />;
  return (
    <dl className={uiClass(s.delivery)}>
      {q.data.map((row) => (
        <div key={row.eventId + ':' + row.purpose}>
          <dt>
            {row.purpose === 'Group'
              ? uiText.text_50eee55c9937
              : row.purpose === 'Channel'
                ? uiText.text_872445576c9b
                : uiText.text_f6a1af6f6496}
          </dt>
          <dd>
            {
              {
                Pending: uiText.text_41483c9e8785,
                Delivered: uiText.text_cd8457762e8c,
                Superseded: uiText.text_74c4a12d53da,
              }[row.state]
            }
          </dd>
        </div>
      ))}
    </dl>
  );
}
