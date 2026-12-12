'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { assistantAnswerText } from './model';
import { uiClass } from '@/components/ui/classes';
import Link from 'next/link';

import { clientValidator } from '@/lib/api/client-contract';
import { isRecord } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';
import { BookOpen, ChevronLeft, Sparkles } from '@/components/ui/icons';
import { createContext, useContext, useState } from 'react';
import { Button } from '@/components/ui/button';
import appearance from './workspace.module.css';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { usePersonalApi } from '../provider';
import { citationSourceMatches } from './model';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForRecords = { aiIntegration: defaultInterfaceCopy.aiIntegration };
const interfaceCopyForAssistantCitation1 = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v7Ui: defaultInterfaceCopy.v7Ui,
};
const interfaceCopyForCitationSource2 = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v7Ui: defaultInterfaceCopy.v7Ui,
};
const interfaceCopyForAssistantResult3 = {
  adaptiveUi: defaultInterfaceCopy.adaptiveUi,
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v102Ui: defaultInterfaceCopy.v102Ui,
};

export type Citation = components['schemas']['KnowledgeCitation'];
export const AssistantCitationNavigation = createContext<((citation: Citation) => void) | null>(
  null,
);
function Strings({ value, title }: { value: unknown; title: string }) {
  const items = Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  return items.length ? (
    <section>
      <h3>{title}</h3>
      <ul>
        {items.map((v, i) => (
          <li key={i} dir="auto">
            {v}
          </li>
        ))}
      </ul>
    </section>
  ) : null;
}
function Records({ value, title, schema }: { value: unknown; title: string; schema: string }) {
  const { aiIntegration: t } = useInterfaceCopy(interfaceCopyForRecords);

  const items = Array.isArray(value)
    ? value.flatMap((v) => {
        const p = clientValidator({ $ref: `#/components/schemas/${schema}` }).safeParse(v);
        return p.success && isRecord(p.data) ? [p.data] : [];
      })
    : [];
  return items.length ? (
    <section>
      <h3>{title}</h3>
      {items.map((v, i) => (
        <article className={uiClass('card')} key={i}>
          {typeof v.title === 'string' && <h4 dir="auto">{v.title}</h4>}
          {['description', 'reason', 'objective'].map((key) =>
            typeof v[key] === 'string' ? (
              <p key={key} dir="auto">
                {v[key] as string}
              </p>
            ) : null,
          )}
          {typeof v.estimatedMinutes === 'number' && (
            <p>
              {t.minutes}: {number(v.estimatedMinutes)}
            </p>
          )}
          <Strings title={t.steps} value={v.steps} />
        </article>
      ))}
    </section>
  ) : null;
}
function AssistantCitation({
  citation: c,
  conversation,
}: {
  citation: Citation;
  conversation: boolean;
}) {
  const { aiIntegration: t } = useInterfaceCopy(interfaceCopyForAssistantCitation1);
  const openCitation = useContext(AssistantCitationNavigation);
  return (
    <li>
      <button
        type="button"
        className={uiClass('row')}
        data-assistant-control={citationControl(c)}
        disabled={!openCitation}
        onClick={() => openCitation?.(c)}
      >
        <span className={uiClass('tile-icon')}>
          <BookOpen size={conversation ? 20 : 22} />
        </span>
        <span className={uiClass('grow')}>
          <h4 dir="auto">{c.title}</h4>
          <p>
            {t.version} {number(c.version)}
            {c.sectionTitle && <> · {c.sectionTitle}</>}
            {c.pageStart !== null && (
              <>
                {' '}
                · {t.page} {number(c.pageStart)}
                {c.pageEnd !== null && c.pageEnd !== c.pageStart && <>–{number(c.pageEnd)}</>}
              </>
            )}
          </p>
        </span>
        <span className={uiClass('chev')}>
          <ChevronLeft size={conversation ? 15 : 18} />
        </span>
      </button>
    </li>
  );
}

export function citationControl(citation: Citation) {
  return ['citation', citation.sourceId, citation.version, citation.chunkId].join(':');
}

export function CitationSource({
  citation,
  sourceHref,
  onOpenSource,
}: {
  citation: Citation;
  sourceHref: string;
  onOpenSource: () => void;
}) {
  const { v7Ui, aiIntegration: t } = useInterfaceCopy(interfaceCopyForCitationSource2);
  const query = usePersonalApi<components['schemas']['EducationalSourceResult']>(
    '/api/v1/sources/' + citation.sourceId,
  );
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (!query.data) return <LoadingSkeleton variant="details" />;
  const source = query.data;
  if (!citationSourceMatches(citation, source))
    return (
      <p className={uiClass('alert warn')} role="status">
        {v7Ui.citationChanged}
      </p>
    );
  return (
    <div className={appearance.citationReader} data-citation-source>
      <h2 dir="auto">{source.title}</h2>
      <p className={appearance.citationMeta}>
        {t.version} {number(citation.version)}
        {citation.pageStart !== null && (
          <>
            {' '}
            · {t.page} {number(citation.pageStart)}
            {citation.pageEnd !== null && citation.pageEnd !== citation.pageStart && (
              <>–{number(citation.pageEnd)}</>
            )}
          </>
        )}
      </p>
      <article className={appearance.citationCard}>
        <h3 dir="auto">{citation.sectionTitle || v7Ui.citationTitle}</h3>
        {citation.quotePreview ? (
          <blockquote dir="auto">{citation.quotePreview}</blockquote>
        ) : (
          <p>{v7Ui.noQuotePreview}</p>
        )}
        <Link
          href={sourceHref}
          title={v7Ui.citationPrivacy}
          onNavigate={(event) => {
            event.preventDefault();
            onOpenSource();
          }}
        >
          <BookOpen size={18} aria-hidden="true" />
          {v7Ui.openSource}
        </Link>
      </article>
    </div>
  );
}
/** Preserve ordinary RTL text; fenced code uses its own LTR horizontal scrollport. */
export function AssistantText({ text }: { text: string }) {
  return text
    .split(/(```[\s\S]*?```|\$\$[\s\S]*?\$\$)/g)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, index) =>
      part.startsWith('$$') ? (
        <div key={index} dir="ltr" role="math" data-assistant-formula>
          {part.slice(2, -2).trim()}
        </div>
      ) : part.startsWith('```') ? (
        <pre key={index} dir="ltr">
          <code>{part.replace(/^```[^\n]*\n?/, '').replace(/```$/, '')}</code>
        </pre>
      ) : (
        <p className={uiClass('policy')} key={index} dir="auto" style={{ whiteSpace: 'pre-wrap' }}>
          {part}
        </p>
      ),
    );
}
export function AssistantResult({
  value,
  question,
  conversation = false,
}: {
  value: Record<string, unknown>;
  question?: string;
  conversation?: boolean;
}) {
  const { t: translate } = useI18n();
  const {
    aiIntegration: t,
    v102Ui,
    adaptiveUi,
  } = useInterfaceCopy(interfaceCopyForAssistantResult3);

  const [copyNotice, setCopyNotice] = useState('');
  const citations = [
    ...(Array.isArray(value.citations) ? value.citations : []),
    ...(Array.isArray(value.claims)
      ? value.claims.flatMap((c) => (isRecord(c) && Array.isArray(c.citations) ? c.citations : []))
      : []),
    ...(Array.isArray(value.results)
      ? value.results.flatMap((r) => (isRecord(r) ? [r.citation] : []))
      : []),
  ].flatMap((v) => {
    const p = clientValidator({ $ref: '#/components/schemas/KnowledgeCitation' }).safeParse(v);
    return p.success ? [p.data as Citation] : [];
  });
  const unique = [
    ...new Map(citations.map((c) => [c.sourceId + ':' + c.version + ':' + c.chunkId, c])).values(),
  ];
  const answerText = assistantAnswerText(value);
  return (
    <section
      className={uiClass(conversation ? 'bubble v5-native-form' : 'v5-native-form')}
      aria-label={t.result}
      data-assistant-result
    >
      {conversation && (
        <header data-assistant-response-header>
          <Sparkles size={23} aria-hidden="true" />
          <b>{translate('assistant.title')}</b>
        </header>
      )}
      {!conversation && (
        <div className={uiClass('card hero v4-hero')}>
          <h2 className={uiClass('v5-assistant-heading')} dir="auto">
            {question || t.result}
          </h2>
          <p>{t.reviewAnswer}</p>
        </div>
      )}
      {value.status === 'Empty' && <p role="status">{t.empty}</p>}
      {value.status === 'InsufficientEvidence' && <p role="status">{t.insufficient}</p>}
      {isRecord(value.provenance) && value.provenance.kind === 'GeneralFallback' && (
        <p role="status">{adaptiveUi.generalFallback}</p>
      )}
      {['summary', 'academicSummary', 'explanation', 'answer'].map((key) => {
        const v = value[key];
        const text =
          typeof v === 'string' ? v : isRecord(v) && typeof v.text === 'string' ? v.text : null;
        return text ? <AssistantText key={key} text={text} /> : null;
      })}
      {Array.isArray(value.results) &&
        value.results.map((row, i) =>
          isRecord(row) && typeof row.text === 'string' ? (
            <p key={i} dir="auto">
              {row.text}
            </p>
          ) : null,
        )}
      {isRecord(value.progress) && typeof value.progress.description === 'string' && (
        <p dir="auto">{value.progress.description}</p>
      )}
      <Strings title={t.steps} value={value.steps ?? value.preparationSteps} />
      <Strings title={t.hints} value={value.hints} />
      <Strings title={t.priorities} value={value.priorities ?? value.priorityTopics} />
      <Records title={t.strengths} value={value.strengths} schema="AiInsight" />
      <Records title={t.risks} value={value.risks} schema="AiInsight" />
      <Records title={t.attention} value={value.attentionAreas} schema="AiAttentionArea" />
      <Records title={t.upcoming} value={value.upcomingItems} schema="AiUpcomingItem" />
      <Records title={t.planItems} value={value.planItems} schema="AiPlanItem" />
      <Records title={t.activities} value={value.activities} schema="AiTeachingActivity" />
      <Records title={t.recommendations} value={value.recommendations} schema="AiRecommendation" />
      {!!unique.length && (
        <section aria-label={t.sources}>
          <ul className={uiClass('list v5-assistant-citations')}>
            {unique.map((c) => (
              <AssistantCitation
                key={c.sourceId + ':' + c.version + ':' + c.chunkId}
                citation={c}
                conversation={conversation}
              />
            ))}
          </ul>
        </section>
      )}
      {conversation && (
        <footer data-assistant-response-actions>
          <Button
            variant="ghost"
            size="icon"
            aria-label={v102Ui.copyAnswer}
            disabled={!answerText}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(answerText);
                setCopyNotice(v102Ui.answerCopied);
              } catch {
                setCopyNotice(v102Ui.answerCopyFailed);
              }
            }}
          >
            <FigmaIcon name="copy-answer" size={21} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={v102Ui.saveAnswer}
            title={v102Ui.actionUnavailable}
            disabled
          >
            <FigmaIcon name="bookmark-answer" size={21} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={v102Ui.positiveFeedback}
            title={v102Ui.actionUnavailable}
            disabled
          >
            <FigmaIcon name="thumbs-up" size={21} />
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/personal/settings/help" aria-label={v102Ui.reportAnswer}>
              <FigmaIcon name="thumbs-down" size={21} />
            </Link>
          </Button>
          {copyNotice && <span role="status">{copyNotice}</span>}
        </footer>
      )}
    </section>
  );
}
