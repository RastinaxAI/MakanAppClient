import { expect, type Page } from '@playwright/test';
import { aiIntegration as t, v103Ui } from '../../src/content/fa';
export async function openAssistantChat(page: Page) {
  if (new URL(page.url()).pathname.endsWith('/studio'))
    await page.goto('/personal/assistant?view=chat');
  const query = new URL(page.url()).searchParams;
  if (
    ['prompts', 'history', 'sources'].includes(query.get('view') ?? '') ||
    query.get('tab') === 'outputs'
  ) {
    await page
      .locator('[data-web-page-header=assistant]')
      .getByRole('button', { name: 'بازگشت', exact: true })
      .click();
  }
  await expect(page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true })).toBeVisible();
}
export async function assistantOptions(page: Page) {
  await page
    .getByRole('banner')
    .getByRole('button', { name: /^(انتخاب سهمیه|سهمیه عادی|سهمیه آموزشگاه)$/ })
    .click();
  return page.getByRole('dialog', { name: t.chooseQuota, exact: true });
}
export async function chooseAssistantPayer(page: Page, value: string) {
  if (new URL(page.url()).pathname.endsWith('/studio')) {
    await page.getByLabel(t.payer, { exact: true }).selectOption(value);
    return;
  }
  await openAssistantChat(page);
  const options = await assistantOptions(page);
  await options.getByLabel(t.payer, { exact: true }).selectOption(value);
  await options.getByRole('button', { name: t.done, exact: true }).click();
}
export async function assistantTools(page: Page) {
  await page.goto('/personal/assistant/studio');
  const studio = page.locator('[data-assistant-studio]');
  await expect(studio).toBeVisible();
  return studio;
}
export async function returnToAssistantQuestion(page: Page) {
  await page.goto('/personal/assistant?view=chat');
}
export async function openAssistantContext(page: Page) {
  const root = page.locator('[data-assistant-workspace-root]');
  await expect(root).toBeVisible();
  const opener = page.getByRole('button', { name: v103Ui.openContext, exact: true });
  if (await opener.isVisible()) await opener.click();
  const panel = page.locator('[data-assistant-context-panel]:visible').first();
  await expect(panel).toBeVisible();
  const expand = panel.locator('[data-source-toggle][aria-expanded="false"]');
  if (await expand.isVisible()) await expand.click();
}
export async function closeAssistantContext(page: Page) {
  const close = page.getByRole('button', { name: v103Ui.closeContext, exact: true });
  if (await close.isVisible()) await close.click();
}
export async function openAssistantPrompts(page: Page) {
  await openAssistantContext(page);
  await page
    .locator('[data-assistant-context-panel]:visible')
    .getByRole('button', { name: v103Ui.prompts, exact: true })
    .click();
  await expect(page.locator('[data-assistant-prompts]')).toBeVisible();
}
