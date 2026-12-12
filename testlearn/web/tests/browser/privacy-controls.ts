import { expect, type Page } from '@playwright/test';
import { privacySettings as t, liveFigmaAccount } from '../../src/content/fa';

export async function openPrivacyAdvanced(page: Page) {
  const summary = page.locator('summary', { hasText: liveFigmaAccount.morePrivacy });
  if (!(await summary.locator('..').evaluate((node) => (node as HTMLDetailsElement).open)))
    await summary.click();
}

export async function choosePrivacyAudience(
  page: Page,
  field:
    | 'directMessagesAudience'
    | 'phoneNumberVisibilityAudience'
    | 'phoneNumberDiscoveryAudience'
    | 'groupInvitesAudience',
  audience: keyof typeof t.audiences,
) {
  const row = page.getByTestId('privacy-' + field);
  if ((await row.evaluate((node) => node.tagName)) === 'SELECT') {
    await row.selectOption(audience);
    await expect(row).toHaveValue(audience);
    return;
  }
  await openPrivacyAdvanced(page);
  await row.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name: t.audiences[audience], exact: true }).check();
  await dialog
    .getByRole('button', {
      name: field === 'directMessagesAudience' ? t.applyDirect : t.apply,
      exact: true,
    })
    .click();
  await expect(row).toContainText(t.audiences[audience]);
}
