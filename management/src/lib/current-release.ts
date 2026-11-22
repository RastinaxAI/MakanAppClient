// Release policy from the ac9a239 frontend integration handoff. API presence and
// an administrative permission do not enable deferred product capabilities.
export const currentRelease = {
  contractCommit: 'ac9a23968c1449c037cd1eb7f4bae6812252b73d',
  mediaReviewMode: 'Manual',
  communicationAgeRuntime: 'MetadataOnly',
  ageBasedProductGatingEnabled: false,
  subscriptionEnforcementEnabled: false,
  quotaEnforcementEnabled: false,
  aiUsageMode: 'Unmetered',
  paymentsEnabled: false,
  pushEnabled: false,
  personalClassAcademicsEnabled: false,
  accountDeletionExecutionEnabled: false,
  libraryAiEnabled: false,
  libraryPublicDownloadEnabled: false,
} as const;

export function deferredOperation(method: string, path: string): string | undefined {
  if (!currentRelease.pushEnabled && /^\/api\/v1\/notifications\/devices(?:\/|$)/.test(path))
    return 'PUSH_DEFERRED';
  if (
    !currentRelease.personalClassAcademicsEnabled &&
    method !== 'GET' &&
    /^\/api\/admin\/v1\/personal-classes\/[^/]+\/academic-permissions(?:\/|$)/.test(path)
  )
    return 'PERSONAL_CLASS_ACADEMICS_DEFERRED';
  if (
    !currentRelease.accountDeletionExecutionEnabled &&
    method !== 'GET' &&
    /^\/api\/admin\/v1\/privacy\/deletion-requests(?:\/|$)/.test(path)
  )
    return 'ACCOUNT_DELETION_EXECUTION_DISABLED';
  if (
    !currentRelease.paymentsEnabled &&
    (/^\/api\/v1\/(?:commerce\/|school-applications\/[^/]+\/(?:quote|orders)(?:\/|$))/.test(path) ||
      /^\/api\/integrations\/v1\/commerce\//.test(path) ||
      /^\/api\/admin\/v1\/school-applications\/[^/]+\/(?:initial-manager\/confirm|provisioning\/retry)$/.test(
        path,
      ))
  )
    return 'PAYMENTS_DEFERRED';
  return undefined;
}
