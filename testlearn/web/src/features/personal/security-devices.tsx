'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { ProductPage } from '@/components/layout/product-page';
import { NotificationLink } from '@/components/navigation/notification-link';
import { Card } from '@/components/ui/card';
import { DataNote } from '@/components/ui/data-list';
import { Button } from '@/components/ui/button';

import { ConfirmAction } from '@/components/ui/confirm-action';
import { ErrorState, LoadingSkeleton, EmptyState } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { date } from '@/lib/formatting';
import { MonitorSmartphone, ChevronLeft, ShieldCheck, LogOut } from '@/components/ui/icons';
import Link from 'next/link';
import { useState } from 'react';
import { usePersonal, usePersonalApi } from './provider';
import s from './account-services.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSecurityDevices = {
  account_logout: defaultInterfaceCopy.account_logout,
  format_9ca356a23f7a: defaultInterfaceCopy.format_9ca356a23f7a,
  liveFigmaAccount: defaultInterfaceCopy.liveFigmaAccount,
  text_012b8e7bb3b3: defaultInterfaceCopy.text_012b8e7bb3b3,
  text_1706ef5d00c1: defaultInterfaceCopy.text_1706ef5d00c1,
  text_1b292af7dfa0: defaultInterfaceCopy.text_1b292af7dfa0,
  text_2ddbb4f12b8f: defaultInterfaceCopy.text_2ddbb4f12b8f,
  text_5856d67fad0a: defaultInterfaceCopy.text_5856d67fad0a,
  text_5b1d3659c3d8: defaultInterfaceCopy.text_5b1d3659c3d8,
  text_975d46ff5255: defaultInterfaceCopy.text_975d46ff5255,
  text_989d2fe946b8: defaultInterfaceCopy.text_989d2fe946b8,
  text_99bab8fc872f: defaultInterfaceCopy.text_99bab8fc872f,
  text_a7973bda076f: defaultInterfaceCopy.text_a7973bda076f,
  text_ac852c2d9d64: defaultInterfaceCopy.text_ac852c2d9d64,
  text_b1c8d490edb2: defaultInterfaceCopy.text_b1c8d490edb2,
  text_bcdc391af4f9: defaultInterfaceCopy.text_bcdc391af4f9,
  text_c074ded08bf3: defaultInterfaceCopy.text_c074ded08bf3,
  text_c7645d8f947c: defaultInterfaceCopy.text_c7645d8f947c,
  text_d03ca0340b3d: defaultInterfaceCopy.text_d03ca0340b3d,
  text_d6e7c047c656: defaultInterfaceCopy.text_d6e7c047c656,
  text_ea0c56a7535c: defaultInterfaceCopy.text_ea0c56a7535c,
  text_f2415eaf96f4: defaultInterfaceCopy.text_f2415eaf96f4,
  text_f307f4a9a432: defaultInterfaceCopy.text_f307f4a9a432,
  text_f7c6ee7ceb27: defaultInterfaceCopy.text_f7c6ee7ceb27,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForSessionOverview1 = {
  liveFigmaAccount: defaultInterfaceCopy.liveFigmaAccount,
  text_012b8e7bb3b3: defaultInterfaceCopy.text_012b8e7bb3b3,
  text_38e1bb39e307: defaultInterfaceCopy.text_38e1bb39e307,
  text_975d46ff5255: defaultInterfaceCopy.text_975d46ff5255,
  text_99bab8fc872f: defaultInterfaceCopy.text_99bab8fc872f,
  text_a0fa8bc3a1ab: defaultInterfaceCopy.text_a0fa8bc3a1ab,
  text_d555aaf8e0a0: defaultInterfaceCopy.text_d555aaf8e0a0,
  text_ea0c56a7535c: defaultInterfaceCopy.text_ea0c56a7535c,
  text_f307f4a9a432: defaultInterfaceCopy.text_f307f4a9a432,
  text_f7c6ee7ceb27: defaultInterfaceCopy.text_f7c6ee7ceb27,
};

type Session = components['schemas']['UserSessionResult'];
const endpoint = '/api/client/security/sessions';
export function SecurityDevices({ id }: { id?: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForSecurityDevices);
  const { t } = useI18n();

  const q = usePersonalApi<Session[]>(endpoint),
    { call, logout } = usePersonal();
  const [notice, setNotice] = useState('');
  const rows = id ? q.data?.filter((row) => row.id === id) : q.data;
  async function revoke(path: string, method: string) {
    await call(path, { method });
    setNotice(uiText.text_5b1d3659c3d8);
    await q.refetch();
    return true;
  }
  return (
    <ProductPage
      id="MK-48"
      title={id ? uiText.text_bcdc391af4f9 : uiText.liveFigmaAccount.devices}
      subtitle={uiText.v6Ui.personalIdentity}
      headerTools={<NotificationLink />}
      back={id ? '/personal/settings/devices' : '/personal/settings'}
    >
      {id && (
        <div className={uiClass('card hero')}>
          <div className={uiClass('between')}>
            <h3>{uiText.text_c7645d8f947c}</h3>
            <ShieldCheck size={23} />
          </div>
          <p>{uiText.text_d03ca0340b3d}</p>
        </div>
      )}
      {notice && (
        <p role="status" className={s.badge}>
          {notice}
        </p>
      )}
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : !id ? (
        <SessionOverview
          rows={q.data}
          revokeOthers={() => revoke(endpoint + '/revoke-others', 'POST')}
        />
      ) : (
        <>
          <div className={uiClass('list')}>
            {rows?.length ? (
              rows.map((row) => (
                <section className={uiClass('mk-session-row')} key={row.id}>
                  <div className={uiClass('row')}>
                    <span className={uiClass('tile-icon')}>
                      <MonitorSmartphone size={23} />
                    </span>
                    <div className={uiClass('grow')}>
                      <strong>{row.deviceName || uiText.text_012b8e7bb3b3}</strong>
                      <small className={uiClass('muted')}>
                        {uiText.text_975d46ff5255}
                        {date(row.createdAtUtc, true)}
                      </small>
                      {row.isCurrent && (
                        <span className={uiClass('badge')}>{uiText.text_ea0c56a7535c}</span>
                      )}
                    </div>
                    {!id && (
                      <Link
                        aria-label={
                          uiText.text_f307f4a9a432 + (row.deviceName || uiText.text_f7c6ee7ceb27)
                        }
                        href={'/personal/settings/devices/' + row.id}
                      >
                        <ChevronLeft size={20} />
                      </Link>
                    )}
                  </div>
                  {id && (
                    <dl className={uiClass(s.details)}>
                      <div>
                        <dt>{uiText.text_1b292af7dfa0}</dt>
                        <dd>{date(row.createdAtUtc, true)}</dd>
                      </div>
                      {row.lastActivityAtUtc && (
                        <div>
                          <dt>{t('release.sessionLastActivity')}</dt>
                          <dd>{date(row.lastActivityAtUtc, true)}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{uiText.text_5856d67fad0a}</dt>
                        <dd>{date(row.expiresAtUtc, true)}</dd>
                      </div>
                      <div>
                        <dt>{uiText.text_ac852c2d9d64}</dt>
                        <dd>{date(row.absoluteExpiresAtUtc, true)}</dd>
                      </div>
                    </dl>
                  )}
                  <div className={uiClass(s.actions)}>
                    {row.isCurrent ? (
                      <ConfirmAction
                        trigger={uiText.text_989d2fe946b8}
                        title={uiText.text_2ddbb4f12b8f}
                        description={uiText.text_d6e7c047c656}
                        confirm={uiText.account_logout}
                        onConfirm={async () => {
                          await logout();
                          return true;
                        }}
                      />
                    ) : (
                      <ConfirmAction
                        destructive
                        trigger={uiText.text_1706ef5d00c1}
                        title={uiText.text_c074ded08bf3}
                        description={uiText.format_9ca356a23f7a(
                          row.deviceName || uiText.text_a7973bda076f,
                        )}
                        confirm={uiText.text_b1c8d490edb2}
                        onConfirm={() => revoke(endpoint + '/' + row.id, 'DELETE')}
                      />
                    )}
                  </div>
                </section>
              ))
            ) : (
              <EmptyState title={id ? uiText.text_f2415eaf96f4 : uiText.text_99bab8fc872f} />
            )}
          </div>
        </>
      )}
    </ProductPage>
  );
}

function SessionOverview({
  rows,
  revokeOthers,
}: {
  rows: Session[];
  revokeOthers: () => Promise<boolean>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSessionOverview1);

  const current = rows.filter((row) => row.isCurrent);
  const others = rows.filter((row) => !row.isCurrent);
  const identity = (row: Session) => (
    <Link
      key={row.id}
      className={s.sessionRow}
      aria-label={uiText.text_f307f4a9a432 + (row.deviceName || uiText.text_f7c6ee7ceb27)}
      href={'/personal/settings/devices/' + row.id}
    >
      <span className={s.sessionAvatar} aria-hidden="true">
        {(row.deviceName || uiText.text_012b8e7bb3b3).slice(0, 1)}
      </span>
      <span className={s.sessionIdentity}>
        <strong dir="auto">{row.deviceName || uiText.text_012b8e7bb3b3}</strong>
        <small>
          {row.isCurrent
            ? uiText.liveFigmaAccount.currentSession
            : uiText.text_975d46ff5255 + date(row.createdAtUtc, true)}
        </small>
      </span>
      {row.isCurrent ? (
        <span className={s.sessionCurrent}>{uiText.text_ea0c56a7535c}</span>
      ) : (
        <ChevronLeft size={16} aria-hidden="true" />
      )}
    </Link>
  );
  return (
    <>
      {!!current.length && (
        <Card>
          <h3>{uiText.liveFigmaAccount.thisDevice}</h3>
          {current.map(identity)}
        </Card>
      )}
      <Card>
        <h3>{uiText.liveFigmaAccount.otherSessions}</h3>
        {others.length ? others.map(identity) : <EmptyState title={uiText.text_99bab8fc872f} />}
      </Card>
      {!!others.length && (
        <ConfirmAction
          trigger={uiText.liveFigmaAccount.revokeOthers}
          triggerControl={
            <Button variant="outline" className={s.sessionRevoke}>
              {uiText.liveFigmaAccount.revokeOthers}
              <LogOut size={21} />
            </Button>
          }
          title={uiText.text_38e1bb39e307}
          description={uiText.text_d555aaf8e0a0}
          confirm={uiText.text_a0fa8bc3a1ab}
          destructive
          onConfirm={revokeOthers}
        />
      )}
      <DataNote>{uiText.liveFigmaAccount.sessionContactsHint}</DataNote>
    </>
  );
}
