/**
 * Help texts. They are written for the agent as much as for a person: what a command does, what it
 * returns and its limits. The agent reads `brevi --help` before it calls anything.
 */
export const mainHelp = `Brevi CLI: робота з кабінетом Brevi з термінала, з вашими правами.

Використання: brevi <команда> [параметри]

Вхід:
  login                 Запитати токен (створюється в «Мій кабінет → Токени CLI»), перевірити й зберегти
  whoami                Хто увійшов цим токеном і з якими ролями (JSON)
  logout                Видалити токен з цього компʼютера

Довідники:
  fabrics list          Тканини: id, code, name, price, supplier, priceUpdatedAt, active (JSON)
    --search <слова>    Лише ті, де всі слова є в назві або коді
    --all               Разом із тканинами «не використовується»
    --table             Таблиця для людини замість JSON

Увесь API (операції з openapi.json, ваші права):
  api list              Усі операції: operationId, method, path, tag, summary (JSON)
    --search <слова>    Лише ті, де всі слова є в id, шляху, розділі або описі
    --tag <розділ>      Лише операції одного розділу, наприклад Fabrics
  api describe <id>     Параметри, поля тіла й відповідь операції (типи розкрито)
  api call <id>         Виконати операцію
    -p, --param k=v     Параметр шляху або запиту (можна кілька)
    --body <json>       Тіло запиту, або --body @file.json
    --yes               Справді надіслати зміну. Без нього POST/PUT/PATCH/DELETE лише
                        показують, що буде надіслано (нічого не змінюють)

Змінні середовища:
  BREVI_API_TOKEN       Токен замість збереженого (для одного запуску)
  BREVI_API_URL         Інший сервер, за замовчуванням https://api.brevi.com.ua

Коди виходу: 0 готово, 1 API відмовив (рядок з причиною в stderr), 2 команду набрано неправильно.`;

/** Set by the release build (`tools/cli/build-brevi-release.mjs`); absent when Node runs the source. */
declare const BREVI_CLI_VERSION: string | undefined;

/** The version of a released `brevi.exe`, such as `0.3.57`; null when Node runs the source. */
export const releaseVersion: string | null =
  typeof BREVI_CLI_VERSION === 'string' ? BREVI_CLI_VERSION : null;

export const version = `brevi-cli ${releaseVersion ?? 'dev'}`;
