import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Box, Stack, Typography } from '@mui/material';

import { PassportLinkCounts } from './passport-link-counts';
import { PassportUnmatchedRow } from './passport-unmatched-row';
import { usePassportManualLink } from '../../hooks/passports/use-passport-manual-link';

import type { PassportUploadReport } from '../../hooks/passports/use-passport-bulk-upload';

interface Props {
  report: PassportUploadReport;
  canLink: boolean;
  onClose: () => void;
}

const Heading = ({ children }: { children: string }) => (
  <Typography variant="overline" color="text.secondary" component="h3" sx={{ mt: 2 }}>
    {children}
  </Typography>
);

const uploadedText = ({ uploaded, replaced }: PassportUploadReport) =>
  replaced.length > 0
    ? `Завантажено паспортів: ${uploaded}, з них замінено: ${replaced.length}`
    : `Завантажено паспортів: ${uploaded}`;

/**
 * «Результат завантаження» after a bulk drop (CAT-020 R-05): counts, files that did not upload, files that replaced a
 * passport of the same name (R-14), files left unlinked with the reason and a manual link, and the linked files with
 * their model to check.
 */
export function PassportLinkReportDrawer({ report, canLink, onClose }: Props) {
  const manual = usePassportManualLink();
  const link = report.link;
  const unmatched = link?.files.filter((file) => file.status === 'notMatched') ?? [];
  const matched = link?.files.filter((file) => file.status !== 'notMatched') ?? [];
  return (
    <ReferenceEditorDrawer
      titleId="passport-report-title"
      title="Результат завантаження"
      description={uploadedText(report)}
      formId="passport-report"
      paperWidth={560}
      readOnly
      saving={manual.pendingId !== null}
      editLabel={null}
      onClose={onClose}
      onEdit={onClose}
      onSubmit={onClose}
    >
      <Stack sx={{ gap: 1 }}>
        {link && <PassportLinkCounts report={link} />}
        {report.linkSkipped && (
          <Alert severity="warning">
            Файли не прив’язано: немає права змінювати «Товари». Прив’язати їх може той, хто має це
            право.
          </Alert>
        )}
        {report.linkError && <Alert severity="error">{report.linkError}</Alert>}
        {report.failures.length > 0 && (
          <Box>
            <Heading>Не завантажено</Heading>
            {report.failures.map((failure) => (
              <Typography key={failure.fileName} variant="body2">
                {failure.fileName} —{' '}
                <Box component="span" sx={{ color: 'error.main' }}>
                  {failure.message}
                </Box>
              </Typography>
            ))}
          </Box>
        )}
        {report.replaced.length > 0 && (
          <Box>
            <Heading>Замінено</Heading>
            <Typography variant="body2" color="text.secondary">
              Файл з такою назвою вже був у «Паспорти моделей»: вміст оновлено, прив’язка до моделі
              лишилась.
            </Typography>
            {report.replaced.map((fileName) => (
              <Typography key={fileName} variant="body2" sx={{ wordBreak: 'break-word' }}>
                {fileName}
              </Typography>
            ))}
          </Box>
        )}
        {unmatched.length > 0 && (
          <Box>
            <Heading>Не прив’язано</Heading>
            <Box component="ul" sx={{ m: 0, p: 0 }}>
              {unmatched.map((result) => (
                <PassportUnmatchedRow
                  key={result.mediaFileId}
                  result={result}
                  manual={manual}
                  canLink={canLink}
                />
              ))}
            </Box>
          </Box>
        )}
        {matched.length > 0 && (
          <Box>
            <Heading>Прив’язано до моделей</Heading>
            {matched.map((result) => (
              <Typography key={result.mediaFileId} variant="body2" sx={{ wordBreak: 'break-word' }}>
                {result.fileName} →{' '}
                <Box component="span" sx={{ fontWeight: 600 }}>
                  {[result.modelCode, result.modelName].filter(Boolean).join(' · ')}
                </Box>
              </Typography>
            ))}
          </Box>
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
