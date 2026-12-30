import { resetAdminApiState } from '@admin/shared/api-client';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createAdminRouter } from './create-admin-router';
import { defaultAccess } from '../../../test/default-access';
import { App } from '../../app';

import type { SessionRole, SessionUser } from '@admin/core/auth';
import type { ReactNode } from 'react';

const session = vi.hoisted(() => ({ roles: ['Manager'] as SessionRole[] }));

const signedIn = (): SessionUser => ({
  id: '2',
  email: 'manager@brevi.com.ua',
  fullName: 'Олена',
  roles: session.roles,
  avatarUrl: null,
  access: defaultAccess(session.roles),
});

vi.mock('@admin/core/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@admin/core/auth')>()),
  // A signed-in manager; the session guard itself is tested in the auth library.
  RequireAdminSession: ({ children }: { children: (user: SessionUser) => ReactNode }) =>
    children(signedIn()),
  useAdminSession: () => ({ status: 'authenticated', user: signedIn() }),
  useGetAdminSessionRolesQuery: () => ({
    currentData: session.roles,
    isSuccess: true,
    isFetching: false,
  }),
}));

const routers: ReturnType<typeof createAdminRouter>[] = [];
function renderApp() {
  const router = createAdminRouter();
  routers.push(router);
  return render(<App router={router} />);
}

function expectEmptyGridPagination(pageSize: number) {
  const main = within(screen.getByRole('main'));
  // MUI hides this selector below sm; jsdom does not apply the desktop media query.
  // Verify its labelled DOM contract separately from the always-visible actions.
  const sizeSelector = main.getByLabelText('Рядків на сторінці:', {
    selector: '[role="combobox"]',
  });
  expect(sizeSelector).toHaveTextContent(String(pageSize));
  expect(main.getByText('0–0 з 0')).toBeVisible();
  for (const name of ['Перейти на попередню сторінку', 'Перейти на наступну сторінку']) {
    const button = main.getByRole('button', { name });
    expect(button).toBeVisible();
    expect(button).toBeDisabled();
  }
}

afterEach(() => {
  cleanup();
  for (const router of routers.splice(0)) router.dispose();
  resetAdminApiState();
  window.history.replaceState({}, '', '/');
  window.localStorage.clear();
  vi.unstubAllGlobals();
  session.roles = ['Manager'];
});

describe('owner menu', () => {
  it('opens «Звіти цеху» from the menu for the owner', async () => {
    session.roles = ['Admin'];
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/');
    renderApp();

    const navigation = await screen.findByRole('navigation', { name: 'Основна навігація' });
    await user.click(within(navigation).getByRole('button', { name: 'Загальні звіти' }));
    const list = within(navigation).getByRole('list', { name: 'Загальні звіти' });
    expect(within(list).getByRole('link', { name: 'Звіти цеху' })).toHaveAttribute(
      'href',
      '/production/reports',
    );
  });
});

describe('React Admin routing', () => {
  it('shows all legacy sections without linking to pages that have not migrated', async () => {
    const user = userEvent.setup();
    renderApp();
    const navigation = screen.getByRole('navigation', { name: 'Основна навігація' });
    expect(within(navigation).queryByText('Початок')).not.toBeInTheDocument();
    // «Бухгалтерія» is for the director only (ACC-001).
    expect(
      within(navigation).queryByRole('button', { name: 'Бухгалтерія' }),
    ).not.toBeInTheDocument();
    const sections = [
      [
        'Менеджер сервісу',
        [
          'Мій день',
          'Завдання',
          'Ліди',
          'Заявки з сайту',
          'Нерозібрані листи',
          'Комерційні пропозиції',
          'Ціна вишивки',
          'Контрагенти',
          'Угоди',
        ],
      ],
      ['Швейний цех', ['Виробничі завдання', 'Прогноз пошиття', 'Архів цеху']],
      ['Склад тканин', ['Залишки', 'Рух тканини', 'Що замовити']],
      [
        'Загальні довідники',
        [
          'Товари',
          'Типи і розділи',
          'Тканини та фурнітура',
          'Операції',
          'Параметри ціноутворення',
          'Імпорт цін',
        ],
      ],
      ['Медіатека', ['Бібліотека фото', 'Паспорти моделей', 'Файли виробничих завдань']],
      ['Загальні звіти', ['Звіти складу']],
    ] as const;

    for (const [section, entries] of sections) {
      const sectionButton = within(navigation).getByRole('button', { name: section });
      await user.click(sectionButton);
      const list = within(navigation).getByRole('list', { name: section });
      expect(
        within(list)
          .getAllByRole('listitem')
          .map((item) => item.textContent?.replace('Ще не доступно', '')),
      ).toEqual(entries);
      expect(within(list).queryAllByRole('link')).toHaveLength(
        section === 'Загальні довідники'
          ? 6
          : section === 'Менеджер сервісу'
            ? 8
            : section === 'Швейний цех'
              ? 3
              : section === 'Склад тканин'
                ? 3
                : section === 'Медіатека'
                  ? 3
                  : section === 'Загальні звіти'
                    ? 1
                    : 0,
      );
    }
  });

  it('shows the manager desk and the signed-in person in the profile menu', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/');
    renderApp();

    expect(
      await screen.findByRole('heading', { name: 'Робочий стіл менеджера' }, { timeout: 5000 }),
    ).toBeVisible();
    expect(screen.queryByText('Демо-дані')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Профіль' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText('manager@brevi.com.ua')).toBeVisible();
    expect(within(menu).getByText('Менеджер')).toBeVisible();
    expect(within(menu).getByRole('menuitem', { name: 'Мій кабінет' })).toBeVisible();
    await user.keyboard('{Escape}');
    expect(
      within(screen.getByRole('navigation', { name: 'Основна навігація' })).queryByRole('link', {
        name: 'Початок',
      }),
    ).not.toBeInTheDocument();
  });

  it('keeps the shell on an unknown URL and provides a way back', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/unknown');
    renderApp();

    expect(screen.getByRole('main')).toHaveTextContent('Сторінку не знайдено');
    await user.click(screen.getByRole('link', { name: 'На початок' }));
    expect(
      await screen.findByRole('heading', { name: 'Робочий стіл менеджера' }, { timeout: 5000 }),
    ).toBeVisible();
  });

  // Includes the first lazy-loaded reference module and grid on a cold worker.
  it('sends the old «Мої завдання» URL to «Мій день › Усі завдання» and switches to «Сьогодні»', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/crm/tasks');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Усі завдання' })).toBeVisible();
    expect(window.location.pathname).toBe('/crm/tasks');
    const navigation = screen.getByRole('navigation', { name: 'Основна навігація' });
    expect(within(navigation).getByRole('link', { name: /Мій день/ })).toHaveAttribute(
      'href',
      '/crm/my-day',
    );
    expect(within(navigation).getByRole('link', { name: 'Завдання' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await user.click(screen.getByRole('tab', { name: 'Сьогодні' }));
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Мій день' })).toBeVisible();
    expect(window.location.pathname).toBe('/crm/my-day');
  }, 15_000);

  it('keeps the task of an old «Мій день › Усі завдання» link', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );
    window.history.replaceState({}, '', '/crm/my-day?tab=tasks&task=5');
    renderApp();
    await vi.dynamicImportSettled();
    expect(
      await screen.findByRole('heading', { name: 'Усі завдання', hidden: true }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/crm/tasks');
    expect(window.location.search).toBe('?task=5');
  }, 15_000);

  it('sends the old suppliers URL to «Менеджер сервісу → Контрагенти» inside the Brevi shell', async () => {
    // A new body per request: the shell also asks for the task overview of «Робочий стіл».
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );
    window.history.replaceState({}, '', '/references/supplier');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Постачальники' })).toBeVisible();
    expect(window.location.pathname).toBe('/crm/counterparties');
    expect(window.location.search).toBe('?tab=suppliers');
    expect(screen.getByRole('tab', { name: 'Клієнти' })).toBeVisible();
    const navigation = screen.getByRole('navigation', { name: 'Основна навігація' });
    expect(within(navigation).getByRole('link', { name: 'Контрагенти' })).toHaveAttribute(
      'href',
      '/crm/counterparties',
    );
    expect(within(navigation).queryByRole('link', { name: 'Клієнти' })).not.toBeInTheDocument();
    expect(await screen.findByText('Постачальників поки немає')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  }, 15_000);

  it('sends the old additional references URL to pricing parameters inside the Brevi shell', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(
          async () =>
            new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
        ),
    );
    window.history.replaceState({}, '', '/references/additional-reference');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Параметри ціноутворення' })).toBeVisible();
    expect(window.location.pathname).toBe('/references/pricing-parameters');
    expect(
      within(screen.getByRole('navigation', { name: 'Основна навігація' })).getByRole('link', {
        name: 'Параметри ціноутворення',
      }),
    ).toHaveAttribute('href', '/references/pricing-parameters');
    expect(await screen.findByText('Параметрів поки немає')).toBeVisible();
  });

  it('sends the old fabrics and accessories URLs to the one materials page', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(
          async () =>
            new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
        ),
    );
    window.history.replaceState({}, '', '/references/garment-accessory?tab=fabrics');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Тканини та фурнітура' })).toBeVisible();
    expect(window.location.pathname).toBe('/references/materials');
    const navigation = screen.getByRole('navigation', { name: 'Основна навігація' });
    expect(within(navigation).getByRole('link', { name: 'Тканини та фурнітура' })).toHaveAttribute(
      'href',
      '/references/materials',
    );
    expect(await screen.findByText(/Тканин поки немає/)).toBeVisible();
    expectEmptyGridPagination(10);

    await userEvent.setup().click(screen.getByRole('tab', { name: 'Фурнітура' }));

    expect(window.location.search).toBe('?tab=accessories');
    expect(await screen.findByText(/Фурнітури поки немає/)).toBeVisible();
  });

  it('opens operations directly and activates the shared legacy menu entry', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(
          async () =>
            new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
        ),
    );
    window.history.replaceState({}, '', '/references/garment-part-operation');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Операції' })).toBeVisible();
    expect(
      within(screen.getByRole('navigation', { name: 'Основна навігація' })).getByRole('link', {
        name: 'Операції',
      }),
    ).toHaveAttribute('href', '/references/garment-part-operation');
    expect(screen.getByRole('tab', { name: 'Операції' })).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText(/Операцій поки немає/)).toBeVisible();
    expectEmptyGridPagination(10);
    await userEvent.setup().click(screen.getByRole('tab', { name: 'Групи деталей' }));
    expect(await screen.findByText('Груп поки немає')).toBeVisible();
    expect(window.location.search).toBe('?tab=groups');
  });

  it('opens the «Товари» page directly with tabs and an active menu link', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn((request: Request) =>
        Promise.resolve(
          new Response(
            JSON.stringify(
              request.url.includes('/products/overview')
                ? {
                    items: [],
                    page: 1,
                    pageSize: 25,
                    total: 0,
                    all: 0,
                    withoutPrice: 0,
                    sections: [],
                  }
                : [],
            ),
            { status: 200 },
          ),
        ),
      ),
    );
    window.history.replaceState({}, '', '/references/products');
    renderApp();
    await vi.dynamicImportSettled();
    expect(await screen.findByRole('heading', { name: 'Товари' })).toBeVisible();
    expect(
      within(screen.getByRole('navigation', { name: 'Основна навігація' })).getByRole('link', {
        name: 'Товари',
      }),
    ).toHaveAttribute('href', '/references/products');
    expect(await screen.findByText('Товарів поки немає')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'ЗІЗ' }));
    expect(window.location.search).toBe('?tab=ppe');
    expect(await screen.findByRole('grid', { name: 'ЗІЗ' })).toBeVisible();
  }, 15_000);

  it('moves the old media link to the photo library inside the Brevi shell', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation((request: Request) =>
          Promise.resolve(
            new Response(
              JSON.stringify(
                request.url.includes('/api/media/files')
                  ? { items: [], total: 0, page: 1, pageSize: 48 }
                  : [],
              ),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            ),
          ),
        ),
    );
    window.history.replaceState({}, '', '/references/media');
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Бібліотека фото' })).toBeVisible();
    expect(window.location.pathname).toBe('/media');
    expect(
      within(screen.getByRole('navigation', { name: 'Основна навігація' })).getByRole('link', {
        name: 'Бібліотека фото',
      }),
    ).toHaveAttribute('href', '/media');
    expect(await screen.findByText(/^Бібліотека поки порожня\./)).toBeVisible();
  });

  it('moves the old passports tab to its own menu item', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ items: [], total: 0, page: 1, pageSize: 25 }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      ),
    );
    window.history.replaceState({}, '', '/media?tab=passports');
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Паспорти моделей' })).toBeVisible();
    expect(window.location.pathname).toBe('/media/passports');
    expect(window.location.search).toBe('');
  });

  it('persists the selected color mode', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/');
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Вибрати тему оформлення' }));
    await user.click(screen.getByRole('menuitem', { name: 'Темна' }));

    expect(window.localStorage.getItem('theme')).toBe('dark');
    expect(screen.getByRole('img', { name: 'Brevi' })).toHaveAttribute(
      'src',
      '/assets/logo/brevi-logo-light.png',
    );
  });
});
