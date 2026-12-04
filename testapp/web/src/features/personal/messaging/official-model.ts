import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
type S = components['schemas'];
export type OfficialPair = S['OfficialSpacesPairResult'];
export type OfficialMetadata = NonNullable<S['OfficialSpaceMetadata']>;
export function matchesSchool(pair: OfficialPair, organizationId: string | null) {
  return (
    pair.organizationId === organizationId &&
    pair.sourceKind === 'Organization' &&
    pair.sourceId === organizationId
  );
}
export function officialMetadataMatches(summary: S['ConversationSummaryResult']) {
  const m = summary.official;
  return (
    !!m &&
    m.organizationId === summary.organizationId &&
    m.purpose === summary.type &&
    ['Group', 'Channel'].includes(m.purpose) &&
    (m.sourceKind === 'PersonalClass'
      ? summary.scope === 'Personal' && m.organizationId === null
      : summary.scope === 'Organization' &&
        !!m.organizationId &&
        ['Class', 'Organization'].includes(m.sourceKind) &&
        (m.sourceKind !== 'Organization' || m.sourceId === m.organizationId))
  );
}
export function officialPairPath(metadata: OfficialMetadata) {
  if (metadata.sourceKind === 'PersonalClass')
    return `/api/v1/personal-classes/${metadata.sourceId}/spaces`;
  return metadata.sourceKind === 'Class'
    ? `/api/v1/organization/classes/${metadata.sourceId}/official-spaces`
    : '/api/v1/organization/official-spaces';
}
export function officialEndpoint(pair: OfficialPair, purpose: 'Group' | 'Channel') {
  return purpose === 'Group' ? pair.group : pair.channel;
}
export function boundOfficialEndpoint(pair: OfficialPair, purpose: 'Group' | 'Channel') {
  const endpoint = officialEndpoint(pair, purpose),
    m = endpoint.official;
  return (
    !!m &&
    m.sourceKind === pair.sourceKind &&
    m.sourceId === pair.sourceId &&
    m.organizationId === pair.organizationId &&
    m.purpose === purpose
  );
}
export function readableOfficialEndpoint(pair: OfficialPair, purpose: 'Group' | 'Channel') {
  const endpoint = officialEndpoint(pair, purpose);
  return (
    !(
      pair.group.state === 'Ready' &&
      pair.channel.state === 'Ready' &&
      !!pair.group.conversationId &&
      pair.group.conversationId === pair.channel.conversationId
    ) &&
    boundOfficialEndpoint(pair, purpose) &&
    endpoint.state === 'Ready' &&
    endpoint.capabilities.canRead &&
    !!endpoint.conversationId
  );
}
export function officialConversationCapabilities(
  summary: S['ConversationSummaryResult'],
  pair: OfficialPair,
) {
  if (
    !officialMetadataMatches(summary) ||
    !summary.official ||
    pair.sourceKind !== summary.official.sourceKind ||
    pair.sourceId !== summary.official.sourceId ||
    pair.organizationId !== summary.organizationId
  )
    return null;
  const purpose = summary.type === 'Group' ? 'Group' : 'Channel';
  const endpoint = officialEndpoint(pair, purpose);
  if (
    endpoint.conversationId !== summary.conversationId ||
    !readableOfficialEndpoint(pair, purpose)
  )
    return null;
  const effective = endpoint.effectiveCapabilities;
  return {
    ...endpoint.capabilities,
    canSend: effective ? effective.canPublish : endpoint.capabilities.canSend,
    canManage: effective
      ? Object.entries(effective).some(([key, allowed]) => key !== 'canPublish' && allowed)
      : endpoint.capabilities.canManage,
  };
}

export function academicActivityMatches(
  message: S['ConversationMessageResult'],
  summary: S['ConversationSummaryResult'],
) {
  const card = message.academicActivity;
  return (
    message.originKind === 'System' &&
    !!card &&
    officialMetadataMatches(summary) &&
    summary.official?.sourceKind === 'Class' &&
    card.classId === summary.official.sourceId &&
    card.organizationId === summary.organizationId &&
    card.destinationConversationId === summary.conversationId &&
    card.destinationPurpose === summary.type &&
    message.conversationId === summary.conversationId
  );
}
export function academicActivityHref(card: NonNullable<S['AcademicActivityCardResult']>) {
  if (card.kind === 'Session')
    return `/personal/education/classes/${encodeURIComponent(card.classId)}?tab=sessions`;
  const area = { Lesson: 'lessons', Assignment: 'assignments', Exam: 'exams' }[card.kind];
  return `/personal/education/${area}/${encodeURIComponent(card.sourceId)}`;
}

export function isMissingOfficialConversation(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    error.problem.code === 'CONVERSATION_NOT_FOUND'
  );
}

export function officialSpacePoll(error: unknown) {
  return isMissingOfficialConversation(error) || (error instanceof ApiError && error.status === 403)
    ? false
    : 10000;
}
