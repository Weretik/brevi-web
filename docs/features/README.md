# Brevi Web feature map

**Checked against routes and code:** 2026-10-16. This is a map of the implementation, not a list of future SDDs. Verify an individual scenario's status in the code and its related specification.

In each feature card, “Structure diagram” shows relationships between parts, “Code structure” shows actual directories and key files with their roles, and “Tests” lists test files with the focused run command. Separate trees for `apps/` and `libs/` do not replace architecture documentation.

## Brevi CLI (`apps/brevi-cli`)

- [Brevi CLI: the admin from a terminal for a person or an agent, signed in with a personal access token](cli/brevi-cli.md).

## Admin React (`apps/admin-react`)

- Service manager: [«КП»: list, «Товари та ціни» editor, «КП для знайомства» with ready templates, PDF, Gmail sending and «Налаштування КП»](admin/quotes.md); [manager tasks: «Завдання менеджерам» (with «Оновити з KeepinCRM») and the task board, «Завдання» in the menu and the tab «Усі завдання» of «Мій день»; tasks of client and lead cards](admin/tasks.md); [«Угоди»: deals made, edited and deleted in Brevi (also from the client card) with retro bonus, «Етапи угод» and a responsible employee, or imported with «Оновити з KeepinCRM»](admin/deals.md); [«Дзвінки Binotel»: the client card tab «Дзвінки» and «Телефонія Binotel» with internal numbers](admin/telephony.md); [«Відправки»: the client card tab with delivery addresses and Nova Poshta waybills, and «Нова пошта»](admin/shipping.md); [«Мій день» (tabs «Сьогодні»: own leads and tasks of today, and «Усі завдання»), «Ліди» from the Google Sheet, KeepinCRM and «Додати ліда» with the lead card, «Статистика лідів», plus «Заявки з сайту» from the site form](admin/leads.md); [«Ціна вишивки»: embroidery and chevron price with «Налаштування»](admin/embroidery.md); [«Контрагенти»: clients and suppliers from KeepinCRM, `/crm/counterparties`](admin/counterparties/README.md) with the [client card](admin/counterparties/clients.md) (with «Файли», «Нотатки» and «Історія змін») and the [supplier list and card](admin/counterparties/suppliers.md).
- Admin foundation: [shell, navigation, and session](admin/shell.md); [«Робочий стіл» by role](admin/dashboard.md).
- Staff accounts: [sign-in users «Користувачі» (Admin only)](admin/users.md); [«Налаштування ШІ»: OpenAI key, models, limit and recognition rules (Admin only)](admin/ai.md); [«Мій кабінет» and the profile menu](admin/profile.md); [«Права доступу»: rights of every role per page, new and deleted roles (Admin only)](admin/access-rights.md); [«Фонові задачі»: schedules, last results and «Запустити зараз» of background tasks](admin/background-tasks.md); [«Журнал дій»: who created, changed or deleted what and when, managers by default](admin/activity-log.md).
- Site content: [«Контент»: «Товари сайту» (site pages of products: show on site, address, SEO and texts in two languages), «Розділи сайту» (the category tree of the site: add, order, hide, SEO and texts), «Статті» (articles of the site with SEO and photos from the library), «Переадресації» (301 redirects of old addresses, transfer of the old-site addresses), «Налаштування SEO сайту» (analytics and verification codes, sharing picture), «Сторінки сайту» (search titles and descriptions, main texts and frequent questions of the fixed pages), «SEO-огляд» (read-only list of what the site misses for search), «Контакти та компанія» (phone, address, hours, managers, payment details and links the site shows), «Наші роботи» and «Сертифікати» (pictures of the two site pages, transfer into «Фото») and privacy and terms](admin/content.md).
- Products: [«Товари» tables, details, creation, and editing](admin/products/products.md); [Sewing fabrics and composition](admin/products/sewing-composition.md); [Article calculation and published prices](admin/products/sewing-pricing.md); [PPE pricing and input approval](admin/products/ppe-pricing.md); [«Паспорти моделей»: PDF passports of sewing models in «Медіатека», bulk drop with auto-link, the card tab «Паспорт» and the «Без паспорта» chip](admin/products/model-passports.md).
- Sewing workshop: [«Швейний цех»: «Виробничі завдання» (етапи, відвантаження, тканина, файли, Telegram), «Журнал робіт», «Прогноз пошиття», «Працівники цеху», «Норми витрати тканини» (з «Комплектацією моделей»), «Робочий час», «Зарплата», «Звіти цеху», «Архів цеху», «Налаштування цеху»](admin/production.md).
- Fabric warehouse: [«Склад тканин» (own menu block): «Залишки» (merged pairs, «Уточнити», Excel, «Перенесення з v133»), «Рух тканини» (receipts, openings, one-off issues, «Видача на завдання» as «Фактична витрата», edit, «Скасувати», «Історія правок», «Відмінити операцію», Excel), «Що замовити» (tabs «Тканина», «Фурнітура») and «Звіти» (tabs «План і факт», «Витрата за період», «Вартість»)](admin/warehouse.md).
- Media: [«Медіатека»: «Бібліотека фото», the photo library with folders, search, upload and usages](admin/media.md); «Паспорти моделей» in [model passports](admin/products/model-passports.md); «Файли виробничих завдань», every file of every production task, in [«Швейний цех»](admin/production.md#файли-виробничих-завдань).
- Reminders: [Telegram deadline reminders: tasks, periods, chats, days off](admin/reminders.md).
- Accounting: [«Бухгалтерія»: «Огляд», «Операції», «Перекази», «Рахунки і каси», «Категорії», «Контрагенти», «Потребують перевірки», «Виписки банку», «Перенесення архіву», «Звіти», «Журнал змін», «Фінанси» in the client and supplier cards (director only)](admin/accounting.md); [«Рахунки на закупку»: purchase invoices from the sheet «финансы» with payment links to «Бухгалтерія» (director only)](admin/purchasing.md).
- Reference data: [fabrics, accessories and colours «Кольори»](admin/references/materials.md); [operations and garment part groups](admin/references/operations.md); [pricing parameters](admin/references/pricing-parameters.md); [«Типи і розділи»: product sections](admin/references/product-sections.md); [«Імпорт цін»: PPE supplier prices](admin/references/price-import.md).

## Site Next.js (`apps/site`)

- Frame: [shell: layout, header with the catalog mega menu and «Пошук», footer, languages, 404](site/shell.md); [redirects of old addresses](site/redirects.md); [SEO settings: analytics, verification, sharing picture, texts of the fixed pages, company facts](site/seo-settings.md).
- Pages: [home page](site/home.md), [«Виробництво»](site/production.md), [«Доставка та оплата»](site/delivery.md), [«Контакти»](site/contacts.md), [«Повернення та обмін»](site/returns.md), [«Таблиця розмірів»](site/sizes.md), [«Наші роботи»](site/works.md), [«Сертифікати»](site/certificates.md), [«Статті»](site/articles.md), [«Пошиття з логотипом»](site/logo-printing.md), [«Ціни для опту»](site/wholesale.md), [«Галузі»](site/industries.md), [city pages «Пошиття» and «Робочий одяг»](site/city-pages.md), [«Договір»](site/agreement.md), [«Заявка»](site/request.md), [catalog, category, search, and product pages](site/catalog.md).

## Storefront Angular (`apps/storefront`)

- Main page: [home](storefront/home.md).
- Catalog: [product list and product page](storefront/catalog.md).
- Information: [contacts](storefront/information/contacts.md); [company and information pages](storefront/information/about-us.md); [regions](storefront/information/regions.md).
- Orders: [bulk order](storefront/order-in-bulk.md).
- Navigation: [404 page](storefront/not-found.md).

`apps/storefront/src/app/app.routes.ts` assembles localized `/uk` and `/ru` routes; `apps/admin-react/src/app/router/routes/app-router.tsx` assembles Admin routes. Requirements and task specifications have a [separate SDD index](../specs/README.md); this map explains existing code and relationships. Add a new feature here together with its short description, and update the relevant page after architecture changes.

- BreviERP public information: [description, privacy and terms](admin/public-legal-pages.md).
