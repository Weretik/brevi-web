import type { ReactNode } from 'react';

/** A bordered table of «label | value» pairs, one `row` per line: [label, value] or [label, value, label, value]. */
export function SheetPairs({ rows }: { rows: ReactNode[][] }) {
  return (
    <table>
      <tbody>
        {rows.map((cells, index) => (
          <tr key={index}>
            {cells.map((cell, cellIndex) => (
              <td key={cellIndex} className={cellIndex % 2 === 0 ? 'po-k' : undefined}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A one-column table with a header: «Технічні зміни», «Додаткова інформація», «Розміри». */
export function SheetText({
  title,
  text,
  className,
}: {
  title: string;
  text: string | null;
  className?: string;
}) {
  return (
    <table className={className}>
      <thead>
        <tr>
          <th>{title}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="po-text">{text?.trim() || ' '}</td>
        </tr>
      </tbody>
    </table>
  );
}
