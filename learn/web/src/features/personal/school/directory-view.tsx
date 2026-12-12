'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import Link from 'next/link';
import { FolderPlus, FolderOpen, Users, UserRound } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { base } from './shared';
import s from './people.module.css';
import { PageHeading } from '@/components/navigation/page-heading';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForDirectoryHeader = {
  text_11a6a5d76e76: defaultInterfaceCopy.text_11a6a5d76e76,
  text_318c4a9036f3: defaultInterfaceCopy.text_318c4a9036f3,
  text_34e7820beb9d: defaultInterfaceCopy.text_34e7820beb9d,
  text_4f417e40c6d1: defaultInterfaceCopy.text_4f417e40c6d1,
  text_68c9cbc200a9: defaultInterfaceCopy.text_68c9cbc200a9,
  text_86a659343e8f: defaultInterfaceCopy.text_86a659343e8f,
  text_e5b141057b67: defaultInterfaceCopy.text_e5b141057b67,
};
const interfaceCopyForRecordIdentity1 = {
  text_becb77371bdf: defaultInterfaceCopy.text_becb77371bdf,
  text_c3641f8544d7: defaultInterfaceCopy.text_c3641f8544d7,
};

export function DirectoryHeader({ records = false }: { records?: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForDirectoryHeader);

  return (
    <>
      <header className={uiClass(s.heading)} data-page-heading>
        <PageHeading
          title={records ? uiText.text_11a6a5d76e76 : uiText.text_34e7820beb9d}
          action={
            <Button asChild>
              <Link href={base + '/people/new'}>
                <FolderPlus size={18} />
                {uiText.text_68c9cbc200a9}
              </Link>
            </Button>
          }
        />
        <div>
          <span className={uiClass(s.eyebrow)}>{uiText.text_e5b141057b67}</span>
          <h1>{records ? uiText.text_11a6a5d76e76 : uiText.text_34e7820beb9d}</h1>
          <p>{records ? uiText.text_86a659343e8f : uiText.text_318c4a9036f3}</p>
        </div>
        <Button asChild>
          <Link href={base + '/people/new'}>
            <FolderPlus size={18} />
            {uiText.text_68c9cbc200a9}
          </Link>
        </Button>
      </header>
      <nav className={uiClass(s.sections)} aria-label={uiText.text_4f417e40c6d1}>
        <Link href={base + '/members'} aria-current={!records ? 'page' : undefined}>
          <Users size={19} />
          {uiText.text_34e7820beb9d}
        </Link>
        <Link href={base + '/people'} aria-current={records ? 'page' : undefined}>
          <FolderOpen size={19} />
          {uiText.text_11a6a5d76e76}
        </Link>
      </nav>
    </>
  );
}
export function RecordIdentity({
  name,
  username,
  caption,
}: {
  name: string;
  username?: string | null;
  caption?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForRecordIdentity1);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => Array.from(n)[0])
    .join('');
  return (
    <div className={uiClass(s.identity)}>
      <span className={uiClass(s.avatar)} aria-hidden="true">
        {initials || <UserRound size={22} />}
      </span>
      <div>
        <strong>{name}</strong>
        <small>
          {caption ??
            (username ? (
              <bdi>
                {uiText.text_c3641f8544d7}
                {username}
              </bdi>
            ) : (
              uiText.text_becb77371bdf
            ))}
        </small>
      </div>
    </div>
  );
}
