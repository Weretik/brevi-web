import { compositionRows } from '@admin/production/model';

import type { ProductionItem } from '@admin/production/model';

/** The fabric table «Збережена комплектація · <код моделі>», one row per colour and layer, and the red remark under it. */
export function SheetComposition({ item, remarks }: { item: ProductionItem; remarks: string[] }) {
  const rows = compositionRows(item);
  return (
    <>
      <div className="po-cap">
        Збережена комплектація{item.modelCode ? ` · ${item.modelCode}` : ''}
      </div>
      <table>
        <thead>
          <tr>
            <th>Призначення</th>
            <th>Матеріал / колір</th>
            <th>Норма</th>
            <th>План</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={4}>—</td>
            </tr>
          )}
          {rows.map((row, index) => (
            <tr key={index}>
              <td>{row.purpose}</td>
              <td className="po-text">{row.material}</td>
              <td>{row.norm}</td>
              <td>{row.plan}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {remarks.map((remark) => (
        <p key={remark} className="po-remark">
          {remark}
        </p>
      ))}
    </>
  );
}
