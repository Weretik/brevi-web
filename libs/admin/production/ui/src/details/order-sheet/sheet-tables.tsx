import { applicationRows } from '@admin/production/model';

import type { ProductionItem } from '@admin/production/model';
import type { ReactNode } from 'react';

/**
 * A bordered table of «label | value» pairs, one `row` per line: [label, value] or [label, value, label, value]. A
 * short row's last value spans the rest, so the columns stay aligned.
 */
export function SheetPairs({ rows }: { rows: ReactNode[][] }) {
  const width = Math.max(...rows.map((cells) => cells.length));
  return (
    <table>
      <tbody>
        {rows.map((cells, index) => (
          <tr key={index}>
            {cells.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={cellIndex % 2 === 0 ? 'po-k' : undefined}
                colSpan={cellIndex === cells.length - 1 ? width - cells.length + 1 : undefined}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** «Тканина:» with the fabric, composition and density on one line, then the main and additional colours. */
export function SheetFabric(props: {
  fabric: string;
  mainColor: string;
  additionalColors: string;
}) {
  return (
    <table>
      <tbody>
        <tr>
          <td rowSpan={3} className="po-label">
            Тканина:
          </td>
          <td colSpan={2}>{props.fabric}</td>
        </tr>
        <tr>
          <td className="po-k">Колір основний:</td>
          <td>{props.mainColor}</td>
        </tr>
        <tr>
          <td className="po-k">Колір додатковий:</td>
          <td>{props.additionalColors}</td>
        </tr>
      </tbody>
    </table>
  );
}

/** «Логотип:» and «Вид нанесення:» of each application exactly as saved; «Не зазначено» when there is none. */
export function SheetApplications({ item }: { item: ProductionItem }) {
  return (
    <table>
      <tbody>
        {applicationRows(item).map((row, index) => (
          <tr key={index}>
            <td className="po-label">Логотип:</td>
            <td className="po-text">{row.logo}</td>
            <td className="po-k">Вид нанесення:</td>
            <td>{row.kind}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * «Технічні зміни:» (`stacked`: the title is a highlighted row above the text), «Додаткова інформація:» and
 * «Розміри:» (the title beside the text). Line breaks of the text are kept.
 */
export function SheetText(props: { title: string; text: string | null; stacked?: boolean }) {
  const text = props.text?.trim() || ' ';
  if (props.stacked)
    return (
      <table className="po-changes">
        <tbody>
          <tr>
            <th>{props.title}</th>
          </tr>
          <tr>
            <td className="po-text">{text}</td>
          </tr>
        </tbody>
      </table>
    );
  return (
    <table>
      <tbody>
        <tr>
          <td className="po-label">{props.title}</td>
          <td className="po-text">{text}</td>
        </tr>
      </tbody>
    </table>
  );
}
