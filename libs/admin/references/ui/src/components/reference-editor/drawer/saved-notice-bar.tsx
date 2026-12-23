import { Alert } from '@mui/material';
import { useEffect, useState } from 'react';

const visibleMs = 6000;

/** The short «Збережено» above the footer of a side panel; it goes away by itself. */
export function SavedNoticeBar({ text }: { text: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), visibleMs);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <Alert severity="success" role="status" onClose={() => setVisible(false)} sx={{ mx: 3, mb: 2 }}>
      {text}
    </Alert>
  );
}
