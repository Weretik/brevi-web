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

Змінні середовища:
  BREVI_API_TOKEN       Токен замість збереженого (для одного запуску)
  BREVI_API_URL         Інший сервер, за замовчуванням https://api.brevi.com.ua

Коди виходу: 0 готово, 1 API відмовив (рядок з причиною в stderr), 2 команду набрано неправильно.`;

export const version = 'brevi-cli 0.1.0';
