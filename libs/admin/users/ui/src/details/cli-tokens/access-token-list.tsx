import { accessTokenStatusOf, formatAccessTokenDate } from '@admin/users/model';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';

import type { AccessToken, AccessTokenStatus } from '@admin/users/model';

interface AccessTokenListProps {
  tokens: readonly AccessToken[];
  now: Date;
  /** Shows «Відкликати» on active tokens. */
  onRevoke?: (token: AccessToken) => void;
}

/** Only a token that no longer works is marked; an active one needs no badge. */
const statusText: Partial<Record<AccessTokenStatus, string>> = {
  revoked: 'Відкликаний',
  expired: 'Термін минув',
};

const describeUse = (token: AccessToken) =>
  token.lastUsedAt
    ? `останній вхід ${formatAccessTokenDate(token.lastUsedAt)}`
    : 'ще не використовувався';

/** Tokens newest first: name, the first characters, dates; never the token itself. */
export function AccessTokenList({ now, onRevoke, tokens }: AccessTokenListProps) {
  return (
    <Stack component="ul" divider={<Divider flexItem />} spacing={1.5} sx={{ m: 0, p: 0 }}>
      {tokens.map((token) => {
        const status = accessTokenStatusOf(token, now);
        return (
          <Stack
            component="li"
            direction="row"
            key={token.id}
            spacing={2}
            sx={{ alignItems: 'center', justifyContent: 'space-between', listStyle: 'none' }}
          >
            <Box sx={{ minWidth: 0, opacity: status === 'active' ? 1 : 0.6 }}>
              <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                {token.name}{' '}
                <Typography
                  color="text.secondary"
                  component="span"
                  sx={{ fontFamily: 'monospace' }}
                >
                  brv_{token.prefix}…
                </Typography>
              </Typography>
              <Typography color="text.secondary" variant="body2">
                до {formatAccessTokenDate(token.expiresAt)}, {describeUse(token)}
              </Typography>
              {statusText[status] ? (
                <Typography color="error.main" variant="caption">
                  {statusText[status]}
                </Typography>
              ) : null}
            </Box>
            {onRevoke && status === 'active' ? (
              <Button
                aria-label={`Відкликати токен ${token.name}`}
                color="error"
                onClick={() => onRevoke(token)}
                size="small"
              >
                Відкликати
              </Button>
            ) : null}
          </Stack>
        );
      })}
    </Stack>
  );
}
