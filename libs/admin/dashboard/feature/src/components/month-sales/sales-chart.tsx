import { monthShort, monthTitle } from '@admin/shared/ui';
import { Box, ButtonBase, Stack, Tooltip, Typography } from '@mui/material';

import { numericTextSx } from '../../model/desks/numeric-text';
import { dealCount, salesMoney, shortMoney } from '../../model/desks/sales-money';

import type { SalesBar } from '../../model/desk-views/month-sales-view';

interface SalesChartProps {
  /** The twelve months of the year. */
  bars: readonly SalesBar[];
  /** The chosen month, highlighted. */
  month: string;
  scale: number;
  onMonth: (month: string) => void;
}

const plotHeight = 160;
/** Room for «200 тис.» left of the plot. */
const axisWidth = 64;
/** Below this width of the block the months are numbers, or their names would run together. */
const narrow = '@container (max-width: 559px)';

function BarTip({ bar }: { bar: SalesBar }) {
  return (
    <Stack sx={{ gap: 0.25 }}>
      <Box sx={{ fontWeight: 700 }}>{monthTitle(bar.month)}</Box>
      <Box>
        {salesMoney(bar.total)} · {dealCount(bar.count)}
      </Box>
      {bar.parts.length > 1 &&
        bar.parts.map((part) => (
          <Box key={String(part.id)}>
            {part.name}: {salesMoney(part.total)}
          </Box>
        ))}
    </Stack>
  );
}

/** The year by months, each bar split by manager; a press on a month opens it. */
export function SalesChart({ bars, month, scale, onMonth }: SalesChartProps) {
  return (
    <Box
      aria-label={`Продажі за ${month.slice(0, 4)} рік за місяцями`}
      role="group"
      sx={{ minWidth: 0, pl: `${axisWidth}px`, position: 'relative' }}
    >
      {[1, 0.5, 0].map((share) => (
        <Box
          aria-hidden
          key={share}
          sx={{
            // Longhand: a `borderTop` shorthand would reset the color.
            borderTopColor: 'divider',
            borderTopStyle: 'solid',
            borderTopWidth: 1,
            left: axisWidth,
            position: 'absolute',
            right: 0,
            top: 8 + plotHeight * (1 - share),
          }}
        >
          <Typography
            color="text.secondary"
            sx={{ ...numericTextSx, position: 'absolute', right: '100%', pr: 1, top: -9 }}
            noWrap
            variant="caption"
          >
            {share === 0 ? 0 : shortMoney(scale * share)}
          </Typography>
        </Box>
      ))}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}>
        {bars.map((bar) => (
          <Tooltip key={bar.month} placement="top" title={<BarTip bar={bar} />}>
            <ButtonBase
              aria-label={`${monthTitle(bar.month)}: ${salesMoney(bar.total)}, ${dealCount(bar.count)}`}
              aria-pressed={bar.month === month}
              onClick={() => onMonth(bar.month)}
              sx={{
                borderRadius: '6px',
                flexDirection: 'column',
                pt: 1,
                ...(bar.month === month
                  ? { bgcolor: 'primary.light' }
                  : { '&:hover': { bgcolor: 'action.hover' } }),
              }}
            >
              <Stack
                sx={{
                  alignItems: 'center',
                  gap: '2px',
                  height: plotHeight,
                  justifyContent: 'flex-end',
                  width: '100%',
                }}
              >
                {bar.parts.map((part) => (
                  <Box
                    key={String(part.id)}
                    sx={{
                      bgcolor: part.color,
                      height: `${(part.total / scale) * 100}%`,
                      maxWidth: 24,
                      minHeight: part.total > 0 ? '2px' : 0,
                      width: '60%',
                      '&:first-of-type': { borderRadius: '4px 4px 0 0' },
                    }}
                  />
                ))}
              </Stack>
              <Typography
                color={bar.month === month ? 'text.primary' : 'text.secondary'}
                sx={{ fontWeight: bar.month === month ? 700 : 400, py: 0.5 }}
                variant="caption"
              >
                <Box component="span" sx={{ [narrow]: { display: 'none' } }}>
                  {monthShort(bar.month)}
                </Box>
                <Box component="span" sx={{ display: 'none', [narrow]: { display: 'inline' } }}>
                  {Number(bar.month.slice(5))}
                </Box>
              </Typography>
            </ButtonBase>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}
