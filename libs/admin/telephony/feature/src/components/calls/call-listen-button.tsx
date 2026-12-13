import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useGetCallRecordingMutation } from '@admin/telephony/data-access';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import { Button, Typography } from '@mui/material';

/**
 * «Слухати» (TEL-001 R-08): asks the server for a fresh Binotel link, then plays it in place. Binotel's links
 * expire, so a new press asks again.
 */
export function CallListenButton({ callId }: { callId: string }) {
  const [getRecording, recording] = useGetCallRecordingMutation();

  if (recording.data)
    return (
      <audio controls autoPlay src={recording.data} style={{ width: '100%', height: 32 }}>
        <track kind="captions" />
      </audio>
    );
  return (
    <>
      <Button
        size="small"
        startIcon={<PlayArrowOutlinedIcon />}
        disabled={recording.isLoading}
        onClick={() => void getRecording(callId)}
      >
        Слухати
      </Button>
      {recording.isError && (
        <Typography variant="caption" color="error">
          {adminApiErrorMessage(recording.error, 'Не вдалося отримати запис.')}
        </Typography>
      )}
    </>
  );
}
