# Administration, users and rights

Source: BreviERP feature cards `identity/*`, `activity-log/*`, `scheduling/*`, `ai/*`, `reminders/*`.

## Roles and rights

- Built-in roles: Director (also holds Admin), Admin, Manager, Accountant, WorkshopChief (head of the workshop), Seo;
  more roles can be made on «Права доступу».
- **«Права доступу»** (`AccessRights`): per role, which pages it sees and what it may do (view, create, edit,
  delete). Every work page's API checks them. The Director always has everything. `getAccessRights`,
  `saveRoleAccess` (versioned). What the signed-in token may do: `getSessionAccess`; who is signed in: `getCurrentSession` (`AuthSession`).
  Pages added in December: `shipments` («Відправки», Admin + Manager), `nova-poshta-settings` (Admin), `calls`
  (Admin + Manager), `telephony-settings` (Admin), `correspondence` («Листування») and
  `unsorted-letters` («Нерозібрані листи»), both Admin + Manager.
- **Users** («Користувачі», `AdminUsers`): list, create, change name / email / phone, role, block, password, delete.
  At most one director; only the director changes the director account. `getStaffAccounts`.
- **CLI access and tokens** are managed only in the browser; a token gets 401 there by design.

## Other admin pages

- **«Журнал дій»** (`getActivityEntries`, `getActivityFilters`): who created, changed or deleted what and when; kept
  one year. Read-only.
- **«Фонові задачі»** (`ScheduledTasks`): periodic tasks with schedule, last success / failure and history;
  `getScheduledTasks`, `getScheduledTaskRuns`, `runScheduledTaskNow` (starts a real job: confirm). Among them
  «Дзвінки Binotel» (`binotel-calls`, hourly, on by default), «Листування Gmail» (`gmail-letters`, every 15 minutes, on by default) and «Статуси Нової пошти» (`nova-poshta-tracking`,
  hourly, off until switched on and the Nova Poshta key is set).
- **Integrations** (Admin): «Телефонія Binotel» (`getTelephonyStatus`, internal numbers, see
  [clients-and-sales](clients-and-sales.md)) and «Нова пошта» (`getShippingStatus`: key set or not, never the key;
  last status run, checked, changed, error). Keys are secrets of the server, never set from the CLI.
- **«Налаштування ШІ»** (`AiSettings`, Admin): OpenAI key (write-only), models, monthly limit and use.
- **Telegram reminders** (`ReminderTasks`, `ReminderChats`, `ReminderOccurrences`, `NonWorkingDays`): recurring
  deadline tasks posted on working days at 09:00 Kyiv.
- **Own profile** (`Profile`): `getMyProfile`, `changeMyName`.

## Rules

- Never change users, roles, rights, the AI key or reminder chats unless the user asked for exactly that change.
- Reading «Журнал дій» is the way to answer "who changed X".
