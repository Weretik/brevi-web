import { describe, expect, it } from 'vitest';

import { mapLetter, mapUnsortedLetters } from './letters-response';

const row = {
  id: 'l1',
  sentAt: '2026-12-13T10:00:00Z',
  direction: 'outgoing',
  subject: 'КП',
  snippet: 'Добрий день',
  correspondents: [{ address: 'a@firma.ua', name: null }],
  managers: ['Олена'],
  hasFiles: false,
  attached: false,
};

describe('letters response', () => {
  it('maps unsorted letters and leaves out a card without an id', () => {
    const page = mapUnsortedLetters({
      items: [
        {
          letter: row,
          cards: [
            { customerId: 'c1', leadId: null, name: 'Альфа' },
            { customerId: null, leadId: 7, name: 'Бета' },
            { customerId: null, leadId: null, name: 'Ніхто' },
          ],
        },
      ],
      page: 1,
      pageSize: 50,
      total: 1,
    });
    expect(page.items[0]?.letter.direction).toBe('outgoing');
    expect(page.items[0]?.cards).toEqual([
      { card: { customerId: 'c1' }, name: 'Альфа' },
      { card: { leadId: 7 }, name: 'Бета' },
    ]);
  });

  it('maps a letter with its files', () => {
    const letter = mapLetter({
      id: 'l1',
      sentAt: row.sentAt,
      direction: 'incoming',
      subject: '',
      body: 'Текст',
      from: [{ address: 'a@firma.ua', name: 'Марія' }],
      to: [],
      cc: [],
      bcc: [],
      files: [
        {
          partId: '2',
          fileName: 'ТЗ.pdf',
          contentType: 'application/pdf',
          size: 10,
          inline: false,
        },
      ],
      managers: ['Олена'],
      canReturn: true,
    });
    expect(letter.files).toEqual([{ partId: '2', fileName: 'ТЗ.pdf', size: 10, inline: false }]);
    expect(letter.canReturn).toBe(true);
  });
});
