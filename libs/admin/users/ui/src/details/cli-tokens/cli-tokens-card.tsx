import { countActiveAccessTokens, maxActiveAccessTokens } from '@admin/users/model';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { AccessTokenList } from './access-token-list';
import { ProfileSection } from '../profile/profile-section';

import type { AccessToken } from '@admin/users/model';

interface CliTokensCardProps {
  tokens: readonly AccessToken[];
  now: Date;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onCreate: () => void;
  onRevoke: (token: AccessToken) => void;
}

/** «Токени CLI» in «Мій кабінет»: tokens for the Brevi CLI and the agent in a terminal. */
export function CliTokensCard({
  error,
  loading,
  now,
  onCreate,
  onRetry,
  onRevoke,
  tokens,
}: CliTokensCardProps) {
  const limitReached = countActiveAccessTokens(tokens, now) >= maxActiveAccessTokens;

  return (
    <ProfileSection title="Токени CLI">
      <Typography color="text.secondary" variant="body2">
        Токен дає програмі Brevi CLI та агенту в терміналі ті самі права, що й вам у кабінеті.
        Доступ через CLI вмикає директор у «Користувачі».
      </Typography>
      {error ? (
        <Alert action={<Button onClick={onRetry}>Повторити</Button>} severity="error">
          Не вдалося завантажити токени.
        </Alert>
      ) : null}
      {loading && tokens.length === 0 ? (
        <CircularProgress aria-label="Завантаження токенів" size={24} />
      ) : null}
      {!loading && !error && tokens.length === 0 ? (
        <Typography variant="body2">Токенів ще немає.</Typography>
      ) : null}
      <AccessTokenList now={now} onRevoke={onRevoke} tokens={tokens} />
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Button
          disabled={limitReached}
          onClick={onCreate}
          startIcon={<AddIcon />}
          variant="outlined"
        >
          Створити токен
        </Button>
        {limitReached ? (
          <Typography color="text.secondary" variant="body2">
            Можна мати до {maxActiveAccessTokens} активних токенів. Відкличте зайвий.
          </Typography>
        ) : null}
      </Stack>
    </ProfileSection>
  );
}
