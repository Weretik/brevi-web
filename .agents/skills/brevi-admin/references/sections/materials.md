# Materials and pricing references («Матеріали», «Довідники»)

Source: BreviERP feature cards `reference/*`. Reads are open to any signed-in user; writes need the page right.

## Concepts

- **Fabrics** (`Fabrics`): code `FAB-…`, UA/RU name and composition, density, price per metre and its date, active,
  comment, short description for КП, **supplier** (by name). Composition and density are needed for «КП для
  знайомства».
- **Colours** (`FabricColors`, «Кольори»): the list the workshop and the stock pick colours from (main / additional
  colour of an item, colour of a stock line). Records keep the colour text, so a rename does not change them.
- **Accessories** (`GarmentAccessories`, «Фурнітура»): code `FUR-…`, unit (шт., м, послуга), price and date, supplier.
  A sewing product stores the accessory id and its own quantity.
- **Garment parts** (`GarmentParts`, «Група деталей») group **sewing operations** (`GarmentPartOperations`,
  «Операції»): code `OP-…`, element, variant, norm in minutes (or «time per product»), check date. A group with
  operations cannot be deleted. Labour cost = minutes × minute cost from the parameters.
- **Pricing parameters** (`PricingParameters`, «Параметри ціноутворення»): salary, work time, rates, overhead,
  multipliers, keyed by a fixed `Code` (`SALARY_SEAMSTRESS`…); percentages are fractions (0.25 = 25 %); calculated
  ones have no stored value. **PPE markup rules** (`PpeMarkupRules`): markups per PPE group.
- **Product sections** (`ProductSections`, «Типи і розділи»): sections like «Одяг ЛІТО», «Захист рук», each of type
  Sewing or PPE.
- **Product categories** (`ProductCategories`): catalog categories (route starts `/api/reference/`).
- **Price versions**: a numeric edit of a fabric, accessory or operation appends an approved price version in the
  same save; name-only edits append nothing. A stale edit answers 409.

## Main operations

`getFabrics` / `createFabric` / `updateFabric` / `deleteFabric`; `getFabricColors` / `createFabricColor` /
`updateFabricColor`; `getGarmentAccessories` / `updateGarmentAccessory`; `getGarmentParts`;
`getGarmentPartOperations` / `updateGarmentPartOperation`; `getPricingParameters` / `updatePricingParameter`;
`getPpeMarkupRules` / `updatePpeMarkupRule`; `getProductSections`; `getAdminProductCategories`.
Imports (`importFabrics`, `importGarmentAccessories`, `importGarmentPartOperations`, `importPricingSettings`,
`importProductSections`) are one-time sheet transfers with a preview: not for daily work.

## Rules for changes

- `updateFabric` / `updateGarmentAccessory` are full replacements: read the row first and send every field.
- `createFabric` needs `providerName` of an **existing** supplier (`getCounterpartySuppliers`) and a client-chosen
  `id` (take max id + 1).
- Changing a price or a parameter changes the cost of every product that uses it: say so before asking for «да».
- A fabric used by products cannot be deleted (409); switch it off (`isActive=false`) instead.
