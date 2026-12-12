'use client';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { Select as NativeSelect } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';

import { MemberRoleEditor } from './member-role-editor';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FolderOpen } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
  label,
} from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { number } from '@/lib/formatting';
import { usePersonalApi } from '../provider';
import { SchoolSearch, schoolQuery } from './directory';
import { base, Field, Pager } from './shared';
import { DirectoryHeader, RecordIdentity } from './directory-view';
import s from './people.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForMemberDirectory = {
  text_028c8faf7935: defaultInterfaceCopy.text_028c8faf7935,
  text_0ca10d7c79f2: defaultInterfaceCopy.text_0ca10d7c79f2,
  text_18f6e427c723: defaultInterfaceCopy.text_18f6e427c723,
  text_3c1e3421fa35: defaultInterfaceCopy.text_3c1e3421fa35,
  text_40fbc1ab0d10: defaultInterfaceCopy.text_40fbc1ab0d10,
  text_4108dae42908: defaultInterfaceCopy.text_4108dae42908,
  text_5d33f6812cd4: defaultInterfaceCopy.text_5d33f6812cd4,
  text_5e616c8620d1: defaultInterfaceCopy.text_5e616c8620d1,
  text_628d512903fe: defaultInterfaceCopy.text_628d512903fe,
  text_68d7eb08efbc: defaultInterfaceCopy.text_68d7eb08efbc,
  text_77db9fa6328b: defaultInterfaceCopy.text_77db9fa6328b,
  text_894f57ecc265: defaultInterfaceCopy.text_894f57ecc265,
  text_895400e35aa6: defaultInterfaceCopy.text_895400e35aa6,
  text_a144dcd7df31: defaultInterfaceCopy.text_a144dcd7df31,
  text_c48516c2d4d1: defaultInterfaceCopy.text_c48516c2d4d1,
  text_c8756c7737fc: defaultInterfaceCopy.text_c8756c7737fc,
  text_cefa283cd307: defaultInterfaceCopy.text_cefa283cd307,
  text_e5e36e24f2b7: defaultInterfaceCopy.text_e5e36e24f2b7,
  text_fa55e47f28bc: defaultInterfaceCopy.text_fa55e47f28bc,
  text_fde889f86d84: defaultInterfaceCopy.text_fde889f86d84,
};
const interfaceCopyForMemberDirectory1 = { vnext: defaultInterfaceCopy.vnext };

const roles = [
  ['', uiText.text_b765b14a3118],
  ['Student', uiText.text_35e85a88a0fa],
  ['Teacher', uiText.text_46b599145ed6],
  ['Parent', uiText.text_2d821b70695a],
  ['Manager', uiText.text_8b30165d42c3],
] as const;
export function MemberDirectory({ initialRole = '' }: { initialRole?: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForMemberDirectory);
  const { t: copy } = useI18n();
  const { vnext: t } = useInterfaceCopy(interfaceCopyForMemberDirectory1);

  const [editing, setEditing] = useState<components['schemas']['SchoolMemberResult']>();
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(''),
    [role, setRole] = useState(initialRole),
    [status, setStatus] = useState('');
  const q = usePersonalApi<components['schemas']['SchoolPageOfSchoolMemberResult']>(
    '/api/v1/organization/members?' +
      schoolQuery(page, search, {
        ...(role ? { Role: role } : {}),
        ...(status ? { Status: status } : {}),
      }),
  );
  return (
    <div className={uiClass(s.page)}>
      <PageLead
        variant="form"
        title={copy('sectionNav.people')}
        description={uiText.text_a144dcd7df31}
      />
      <DirectoryHeader />
      <section className={uiClass(s.panel)} aria-label={uiText.text_894f57ecc265}>
        <div className={uiClass(s.roles)} role="group" aria-label={uiText.text_40fbc1ab0d10}>
          {roles.map(([value, title]) => (
            <button
              key={value}
              type="button"
              aria-pressed={role === value}
              onClick={() => {
                setRole(value);
                setPage(1);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <div className={uiClass(s.filters)}>
          <SchoolSearch
            label={uiText.text_a144dcd7df31}
            onSearch={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
          <Field label={uiText.text_c8756c7737fc}>
            <NativeSelect
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">{uiText.text_fa55e47f28bc}</option>
              {['Active', 'Suspended', 'Ended'].map((v) => (
                <option key={v} value={v}>
                  {label(v)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </section>
      <section className={uiClass(s.panel)} aria-label={uiText.text_77db9fa6328b}>
        <header className={uiClass(s.resultHeading)}>
          <h2>{role ? roles.find(([v]) => v === role)?.[1] : uiText.text_77db9fa6328b}</h2>
          {q.data && (
            <span>
              {number(q.data.totalCount)}
              {uiText.text_028c8faf7935}
            </span>
          )}
          <Link href={base + '/guardians'}>
            {uiText.text_c48516c2d4d1}
            <ArrowLeft size={15} />
          </Link>
        </header>
        {q.isPending ? (
          <LoadingSkeleton />
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        ) : (
          <>
            {q.data.items.length ? (
              <div className={uiClass(s.tableWrap)}>
                <table role="table" className={uiClass(s.table)}>
                  <thead role="rowgroup">
                    <tr role="row">
                      <th role="columnheader">{uiText.text_4108dae42908}</th>
                      <th role="columnheader">{uiText.text_fde889f86d84}</th>
                      <th role="columnheader">{uiText.text_68d7eb08efbc}</th>
                      <th role="columnheader">{uiText.text_5d33f6812cd4}</th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {q.data.items.map((m) => (
                      <tr role="row" key={m.membershipId}>
                        <td role="cell">
                          <RecordIdentity name={m.displayName} username={m.username} />
                        </td>
                        <td role="cell" data-label={uiText.text_628d512903fe}>
                          {m.activeRoles.length ? (
                            <div className={uiClass(s.badges)}>
                              {m.activeRoles.map((r) => (
                                <span className={uiClass(s.roleBadge)} key={r}>
                                  {label(r)}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className={uiClass(s.muted)}>{uiText.text_18f6e427c723}</span>
                          )}
                        </td>
                        <td role="cell" data-label={uiText.text_e5e36e24f2b7}>
                          <StatusBadge value={m.membershipStatus} />
                        </td>
                        <td role="cell" className={uiClass(s.actionCell)}>
                          <Button variant="outline" size="sm" onClick={() => setEditing(m)}>
                            {t.manageRoles}
                          </Button>
                          {m.organizationPersonId ? (
                            <Button asChild size="sm">
                              <Link
                                href={`${base}/people/${m.organizationPersonId}`}
                                aria-label={uiText.text_cefa283cd307 + m.displayName}
                              >
                                <FolderOpen size={16} />
                                {uiText.text_895400e35aa6}
                              </Link>
                            </Button>
                          ) : (
                            <span className={uiClass(s.unlinked)}>{uiText.text_0ca10d7c79f2}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={uiText.text_5e616c8620d1} description={uiText.text_3c1e3421fa35} />
            )}
            <Pager
              page={q.data.page}
              size={q.data.pageSize}
              total={q.data.totalCount}
              onChange={setPage}
            />
          </>
        )}
      </section>
      {editing && (
        <MemberRoleEditor
          key={editing.membershipId}
          member={editing}
          onClose={() => setEditing(undefined)}
          refresh={async () => {
            const result = await q.refetch();
            if (result.isError) throw result.error;
            return result.data?.items.find((m) => m.membershipId === editing.membershipId);
          }}
        />
      )}
    </div>
  );
}
