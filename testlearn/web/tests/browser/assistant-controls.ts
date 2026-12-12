import { expect, type Page } from '@playwright/test';
import { aiIntegration as t } from '../../src/content/fa';

const base = '/personal/assistant';
const root = (page: Page) => page.locator('[data-assistant-view]');
const control = (page: Page, name: string) =>
  page.locator(`[data-assistant-control="${name}"]:visible`).first();

async function openSection(page: Page, name: string) {
  const panel = page.locator('[data-assistant-context-panel]:visible').first();
  if (!(await panel.isVisible())) await control(page, 'menu').click();
  await panel.locator(`[data-assistant-control="${name}"]`).click();
}
export async function openAssistantChat(page: Page) {
  const editor = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
  const view = await root(page).getAttribute('data-assistant-view');
  if (view !== 'home' && view !== 'chat') await returnToAssistantQuestion(page);
  await expect(editor).toBeVisible();
}
export async function assistantOptions(page: Page) {
  if ((await root(page).getAttribute('data-assistant-view')) !== 'payer') {
    await openSection(page, 'status');
    await page
      .locator('[data-assistant-subpage="status"] [data-assistant-control="payer"]')
      .click();
  }
  return page.locator('[data-assistant-subpage="payer"]');
}
export async function chooseAssistantPayer(page: Page, value: string) {
  if (value !== 'Individual' && value !== 'Organization' && value !== 'FreeTrial')
    throw new Error('Unsupported assistant payer: ' + value);
  if (new URL(page.url()).pathname.endsWith('/studio')) {
    await page.getByRole('radio', { name: t.payers[value], exact: true }).check();
    return;
  }
  await openAssistantChat(page);
  const options = await assistantOptions(page);
  await options.getByRole('radio', { name: t.payers[value], exact: true }).check();
  await returnToAssistantQuestion(page);
}
export async function assistantTools(page: Page, tool?: string) {
  await page.goto(base + '/studio' + (tool ? '?tool=' + encodeURIComponent(tool) : ''));
  const studio = page.locator('[data-assistant-studio]');
  await expect(studio).toBeVisible();
  return studio;
}
export async function returnToAssistantQuestion(page: Page) {
  const search = new URL(page.url()).searchParams;
  const id = search.get('conversationId') ?? search.get('conversation');
  await page.goto(
    base + (id ? '?view=chat&conversationId=' + encodeURIComponent(id) : '?view=chat'),
  );
}
export async function openAssistantContext(page: Page) {
  const editor = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
  if (await editor.isVisible()) await control(page, 'composer-sources').click();
  else if ((await root(page).getAttribute('data-assistant-view')) !== 'sources')
    await openSection(page, 'sources');
  await expect(page.locator('[data-assistant-sources-page]')).toBeVisible();
}
export async function closeAssistantContext(page: Page) {
  if ((await root(page).getAttribute('data-assistant-view')) === 'sources')
    await control(page, 'back').click();
}
export async function openAssistantPrompts(page: Page) {
  await openSection(page, 'prompts');
  await expect(page.locator('[data-assistant-prompts]')).toBeVisible();
}
