import { MediaDocumentFrame } from '@admin/media/ui';

import { useMediaDocumentContent } from '../../hooks/files/use-media-document-content';

interface Props {
  /** The library file of the PDF. */
  fileId: number;
  fileName: string;
}

/**
 * A library PDF shown in the browser's viewer, read through the API with the session (CAT-020 D-01). The product card
 * uses it for the model passport.
 */
export function MediaDocumentViewer({ fileId, fileName }: Props) {
  const content = useMediaDocumentContent(fileId, fileName);
  return (
    <MediaDocumentFrame
      fileName={fileName}
      url={content.url}
      loading={content.loading}
      error={content.error}
      onRetry={content.retry}
      onDownload={content.download}
    />
  );
}
