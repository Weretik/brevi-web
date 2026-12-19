# КП (commercial proposals) and «Ціна вишивки»

Source: BreviERP feature cards `crm/clients-and-quotes.md`, `crm/embroidery-price.md`. Admin group «Менеджер сервісу».

## КП concepts

- A **КП** is a proposal for one client («Кому» = a client of «Клієнти», `customerPublicId`). Number `n-month-year`
  (`37-9-2026`) counted per Kyiv month.
- **Who sees what**: a Manager creates a КП and becomes responsible; a Manager sees and changes **only own** КП.
  Admin (the Director holds Admin) sees all and gives a КП to any active manager (`setCrmQuoteResponsible`).
- **Items**: a sewing model with fabric variants, a catalog PPE, a one-off PPE (manual price, optional
  «Постачальник» name never in the PDF), «Виріб з нуля» (custom sewing: name, accessories, operations and variants of
  fabrics with metres, priced by the catalog formula), a model in another fabric, «Вишивка» / «Нанесення» rows or
  decoration included in a product price. A separate «Вишивка» / «Нанесення» row is a **price of one piece** only:
  its quantity is optional, it has no sum and adds nothing to the КП total (the PDF shows «Ціна за 1 шт.»).
  Decoration included in a product price shows in the PDF as the band «У ціну виробу включено …: N грн/шт.».
- **PDF**: the recommended fabric variant is a plain line under the item name («Рекомендуємо: <variant>.»).
- **Prices**: each row has three prices (до 9 / 10–40 / від 41 шт.) with a «show» flag; at least one shown price > 0.
  A new catalog row takes the catalog's published prices; a **saved row keeps its prices** (a save never reprices).
  Sewing prices are never typed by hand. A PPE price that differs from the catalog needs a reason.
- **«Перерахувати за актуальними цінами»** (`repriceCrmQuote`): first lists the changes, then applies; manual prices
  stay.
- **Version**: every save sends the loaded `version`; a stale one gets 409 «КП змінили в іншому вікні».
- **Lifecycle**: draft → saved → «Сформувати КП» (PDF, `getCrmQuotePdf`) → sent from the sender's own Gmail
  (`getCrmQuoteSendDraft`, `sendCrmQuote`, marks it Sent) → «Передати в цех» makes a production order.
- **«КП для знайомства»** (introduction): summer / winter pages of 4 models each, only the від 41 шт. price shown;
  «Готові шаблони» are shared layouts without prices.
- History (`getCrmQuoteHistory`): created, copied, saved, sent, repriced, given to a manager, with who and when.
- **Delete**: Director only; a КП with a production order cannot be deleted (409).

## КП operations

| Task                    | Operations                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List / filter           | `getCrmQuotes` (`search`, `status`, `responsibleUserId`, `customerPublicId`, `from`, `to`, paging)                                                                                          |
| Month figures           | `getCrmQuotePeriod`                                                                                                                                                                         |
| Open one                | `getCrmQuote` (items, prices, `version`)                                                                                                                                                    |
| Create                  | `createCrmQuote` (draft; actor becomes responsible)                                                                                                                                         |
| Edit                    | `saveCrmQuote` (whole editor content + `version`)                                                                                                                                           |
| Find products for a row | `searchCrmQuoteCatalog`, `getCrmQuoteCatalogProducts`, fabric facts `getCrmQuoteFabricFacts`, model composition `getCrmQuoteModelComposition`, custom price `calculateCrmQuoteCustomSewing` |
| Reprice / copy / give   | `repriceCrmQuote`, `copyCrmQuote`, `setCrmQuoteResponsible`                                                                                                                                 |
| PDF / send              | `getCrmQuotePdf`, `getCrmQuoteSendDraft`, `sendCrmQuote` (sends a real e-mail)                                                                                                              |
| Settings                | `getCrmQuoteSettings`, `saveCrmQuoteSettings` (Admin)                                                                                                                                       |

## «Ціна вишивки» (embroidery price)

Computes the cost and the price «Ціна» (100 % markup) of an embroidery on a garment or of chevrons, with repeat price
and stabilizer / fabric layout; the embroiderer's rate comes from «Параметри ціноутворення». Saved calculations
(«Збережені», number `ВШ-0042`) keep form, frozen rates and result, optionally a client and a «Макет» photo the
workshop sees. «Додати в КП» (`addCrmQuoteEmbroidery`) puts a saved calculation into a КП as one Embroidery row.
Operations: `getCrmEmbroideryForm`, `calculateCrmEmbroidery` (nothing saved), `saveCrmEmbroideryCalculation`,
`getCrmEmbroideryCalculations` (`customerPublicId`, `from`, `to`), `getCrmEmbroideryCalculation`. Cost and settings
need «Ціна вишивки: собівартість і налаштування» (Director, Admin).

## Rules for changes

- `saveCrmQuote` replaces the whole content: `getCrmQuote` first, change only what was asked, send the rest and the
  `version` back.
- `sendCrmQuote` e-mails the client: show recipients, subject and text and get an explicit «да» for exactly that.
- Never reprice or change prices of a sent КП without saying that the client already has the old prices.
