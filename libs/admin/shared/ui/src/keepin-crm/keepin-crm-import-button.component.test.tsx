import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { KeepinCrmImportButton } from './keepin-crm-import-button';

describe('KeepinCrmImportButton', () => {
  it('starts the import on click', async () => {
    const onImport = vi.fn();
    render(<KeepinCrmImportButton pending={false} onImport={onImport} />);
    await userEvent.click(screen.getByRole('button', { name: 'Оновити з KeepinCRM' }));
    expect(onImport).toHaveBeenCalledOnce();
  });

  it('is locked while the import runs', () => {
    render(<KeepinCrmImportButton pending onImport={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Оновлення…' })).toBeDisabled();
  });
});
