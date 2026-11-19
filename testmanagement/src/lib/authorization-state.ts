type AuthorizationState = {
  user: { id: string };
  revision: string;
  platform: { userId: string; roles: readonly string[]; permissions: readonly string[] } | null;
  capabilities: readonly string[];
};
const keys = (values: readonly string[]) => [...new Set(values)].sort();
// Compare authority only. Ordering and display-name edits do not create a new
// authorization context; account, revision, role or permission changes do.
export function sameAuthorization(a: AuthorizationState, b: AuthorizationState) {
  const fingerprint = (state: AuthorizationState) =>
    JSON.stringify({
      userId: state.user.id.toLowerCase(),
      revision: state.revision,
      platform: state.platform && {
        userId: state.platform.userId.toLowerCase(),
        roles: keys(state.platform.roles),
        permissions: keys(state.platform.permissions),
      },
      capabilities: keys(state.capabilities),
    });
  return fingerprint(a) === fingerprint(b);
}
