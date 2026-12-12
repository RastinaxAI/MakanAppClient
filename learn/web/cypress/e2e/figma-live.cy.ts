import {
  backendRequests,
  button,
  chatId,
  fixture,
  login,
  noOverflow,
  visit,
  type Theme,
} from '../support/commands';

const target = '00000000-0000-4000-8000-000000000102';
function openDecision() {
  button('گزینه‌های گفتگو').click();
  cy.contains('[role="menuitem"]', 'مسدود و گزارش').click();
  return cy.get('[role="dialog"][data-design-scenario="MSG-06"]').should('be.visible');
}
beforeEach(() => {
  fixture('reset');
  fixture('design');
});

for (const theme of ['light', 'dark'] as Theme[]) {
  it(`V1 AUTH01/02 actions, native fields, timer and return path at all three sizes (${theme})`, () => {
    for (const [width, height] of [
      [390, 844],
      [820, 1024],
      [1440, 960],
    ]) {
      cy.viewport(width, height);
      visit('/enter?returnTo=%2Fpersonal%2Fmessages', theme);
      cy.document().then((doc) => doc.fonts.ready);
      cy.get('[data-auth-step] button[type="submit"]').should(($button) => {
        const r = $button[0].getBoundingClientRect();
        expect(Math.abs(r.x + r.width / 2 - width / 2)).to.be.lessThan(1);
        // AUT-02 (6:103, 6:85, 6:67) uses 16px phone gutters and a 456px form.
        expect(r.width).to.be.closeTo(Math.min(width - 32, 456), 1);
      });
      fixture('fault', {
        path: '/api/v1/auth/otp/challenges',
        method: 'POST',
        status: 202,
        testResponseBody: {
          challengeId: '11111111-1111-4111-8111-111111111111',
          expiresAtUtc: new Date(Date.now() + 300000).toISOString(),
          resendAvailableAtUtc: new Date(Date.now() + 60000).toISOString(),
        },
      });
      cy.get('#phone-number').type('۰۹۱۲۰۰۰۰۱۰۱', { delay: 0 });
      button('دریافت کد تأیید').click();
      cy.get('#otp-code').should('be.focused').and('have.attr', 'dir', 'ltr');
      cy.get('#otp-code').should('have.css', 'text-align', 'center');
      cy.contains('p', /ارسال مجدد تا/).should('be.visible');
      cy.get('[data-auth-step]').contains('button', 'ارسال دوباره').should('not.exist');
      button('ویرایش شماره').click();
      cy.get('#phone-number').should('have.value', '9120000101');
      noOverflow();
    }
  });
  it(`Preserved block/report dialog is centered, selectable and keyboard dismissible (${theme})`, () => {
    login();
    for (const [width, height] of [
      [390, 844],
      [820, 1024],
      [1440, 960],
    ]) {
      cy.viewport(width, height);
      visit(`/personal/messages/${chatId}`, theme);
      openDecision().should(($dialog) => {
        const r = $dialog[0].getBoundingClientRect();
        expect(Math.abs(r.x + r.width / 2 - width / 2)).to.be.lessThan(1);
        expect(Math.abs(r.y + r.height / 2 - height / 2)).to.be.lessThan(1);
        expect(r.width).to.be.closeTo(width < 600 ? width - 32 : 480, 1);
        expect(r.height).to.be.closeTo(width < 768 ? 539 : 477, 1);
        expect(r.height).to.be.at.most(height - 48);
        const actions = [...$dialog[0].querySelectorAll('footer button')].map((node) =>
          node.getBoundingClientRect(),
        );
        expect(actions).to.have.length(2);
        if (width >= 768) {
          expect(actions[0].width).to.be.closeTo(actions[1].width, 1);
          expect(actions[0].right).to.be.at.most(actions[1].left);
        }
      });
      cy.get('[role="dialog"] select').should('have.value', 'Spam');
      cy.get('[role="dialog"] input[type="checkbox"]').first().should('be.checked');
      cy.get('[role="dialog"] input[type="checkbox"]').last().should('not.be.checked');
      cy.get('body').type('{esc}');
      cy.get('[role="dialog"]').should('not.exist');
      button('گزینه‌های گفتگو').should('be.focused');
      noOverflow();
    }
    backendRequests(`/api/v1/messaging/blocks/${target}`).should('have.length', 0);
  });
}

it('Block/report blocks only after an explicit decision and a validated server receipt', () => {
  cy.viewport(390, 844);
  login();
  visit(`/personal/messages/${chatId}`);
  openDecision();
  fixture('fault', { path: `/api/v1/messaging/blocks/${target}`, method: 'POST', status: 503 });
  button('ثبت تصمیم').click();
  cy.get('[role="dialog"] [role="alert"]').should('be.visible');
  cy.location('pathname').should('eq', `/personal/messages/${chatId}`);
  button('ثبت تصمیم').click();
  cy.get('[role="dialog"]').should('not.exist');
  cy.location('pathname').should('eq', '/personal/messages');
  backendRequests(`/api/v1/messaging/blocks/${target}`).should('have.length', 2);
});

it('Block/report reports only selected incoming messages, retaining report IDs across an ambiguous retry', () => {
  cy.viewport(390, 844);
  login();
  visit(`/personal/messages/${chatId}`);
  openDecision();
  cy.contains('label', 'مسدود کردن').click();
  cy.contains('label', 'ارسال گزارش').click();
  button('ثبت تصمیم').should('be.disabled');
  cy.get('[role="dialog"] fieldset label').first().click();
  const reportPath = `/api/v1/conversations/${chatId}/messages/00000000-0000-4000-8000-000000011000/reports`;
  fixture('fault', { path: reportPath, method: 'POST', status: 503 });
  button('ثبت تصمیم').click();
  cy.get('[role="dialog"] [role="alert"]').should('be.visible');
  button('انصراف').click();
  openDecision();
  button('ثبت تصمیم').click();
  cy.get('[role="dialog"]').should('not.exist');
  backendRequests(reportPath).then((requests) => {
    expect(requests).to.have.length(2);
    expect(requests[0].body.clientReportId).to.eq(requests[1].body.clientReportId);
    expect(requests[0].body.reason).to.eq('Spam');
  });
  backendRequests(`/api/v1/messaging/blocks/${target}`).should('have.length', 0);
  cy.location('pathname').should('eq', `/personal/messages/${chatId}`);
});

it('mobile conversation owns the full width; the inbox uses its own tablet and desktop pane', () => {
  login();
  for (const [width, height, pane] of [
    [320, 568, 0],
    [390, 844, 0],
    [820, 1024, 260],
    [1440, 960, 344],
  ]) {
    cy.viewport(width, height);
    visit(`/personal/messages/${chatId}`);
    cy.get('[data-chat-list]:visible').should('have.length', pane ? 1 : 0);
    if (pane)
      cy.get('[data-chat-list]:visible').should(($pane) => {
        expect($pane[0].getBoundingClientRect().width).to.be.closeTo(pane, 1);
      });
    cy.get('textarea[aria-label="متن پیام"]')
      .should('be.visible')
      .and(($input) => {
        expect($input[0].getBoundingClientRect().width).to.be.at.least(96);
      })
      .type('پیش‌نویس', { delay: 0 })
      .clear();
    cy.get('[aria-label="پیام‌های گفتگو"]').should(($history) => {
      expect($history[0].scrollWidth).to.be.at.most($history[0].clientWidth + 1);
    });
    noOverflow();
  }
});

for (const type of ['Group', 'Channel'])
  it(`files remain inside the ${type} library and keep the draft on resize`, () => {
    fixture('conversation-details', { type });
    login();
    const id = '00000000-0000-4000-8000-000000000950';
    cy.viewport(390, 844);
    visit(`/personal/messages/${id}/media`);
    cy.contains('[role="tab"]', /^فایل$/)
      .click()
      .should('have.attr', 'aria-selected', 'true');
    cy.get('#conversation-library-panel-files')
      .should('be.visible')
      .and('contain.text', 'جزوه-50.pdf');
    cy.location('pathname').should('eq', `/personal/messages/${id}/media`);
    cy.get('#conversation-library-panel-files input').type('پیش‌نویس جستجو', { delay: 0 });
    cy.viewport(834, 1112);
    cy.get('#conversation-library-panel-files input').should('have.value', 'پیش‌نویس جستجو');
    cy.contains('[role="tab"]', /^رسانه$/).click();
    cy.contains('[role="tab"]', /^فایل$/).click();
    cy.get('#conversation-library-panel-files input').should('have.value', 'پیش‌نویس جستجو');
    cy.get('#conversation-library-panel-files input').type('{enter}');
    cy.location('search').should('contain', 'q=');
    button('پاک‌کردن جستجو').click();
    cy.get('#conversation-library-panel-files input').should('have.value', '');
    cy.location('search').should('not.contain', 'q=');
    cy.get('#conversation-library-panel-files').should('contain.text', 'جزوه-50.pdf');
    backendRequests(`/api/v1/conversations/${id}/media`, 'GET').then((calls) => {
      expect(calls.some((call: { query: { kind?: string } }) => call.query.kind === 'File')).to.eq(
        true,
      );
    });
    noOverflow();
  });
