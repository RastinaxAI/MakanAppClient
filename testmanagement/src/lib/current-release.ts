// Release policy reviewed against the f8178a4 frontend integration handoff. API presence and
// an administrative permission do not enable deferred product capabilities.
export const currentRelease = {
  contractCommit: 'f8178a47de94eae0ec2431adebcb9256a9789786',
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
