import { describe, expect, it } from 'vitest';

import { redirectPath, redirectTargetPath, validateRedirect } from './redirect-validation';

describe('redirectPath', () => {
  it('compares a full link as a lower-case path', () => {
    expect(redirectPath('https://brevi.com.ua/Kostyum//Lider/?utm=1')).toBe('/kostyum/lider');
    expect(redirectPath('/')).toBeNull();
  });
});

describe('redirectTargetPath', () => {
  it('keeps Ukrainian pages without a prefix and drops the retired /uk', () => {
    expect(redirectTargetPath('/catalog/b')).toBe('/catalog/b');
    expect(redirectTargetPath('https://brevi.com.ua/uk/Catalog/B/')).toBe('/catalog/b');
    expect(redirectTargetPath('/ru/catalog/b')).toBe('/ru/catalog/b');
    expect(redirectTargetPath('/ukraina')).toBe('/ukraina');
  });

  it('treats the site root as the home page and a bare query as nothing', () => {
    expect(redirectTargetPath('/uk')).toBe('/');
    expect(redirectTargetPath('/')).toBe('/');
    expect(redirectTargetPath('https://brevi.com.ua')).toBe('/');
    expect(redirectTargetPath('?utm=1')).toBeNull();
    expect(redirectTargetPath(' ')).toBeNull();
  });
});

describe('validateRedirect', () => {
  it('accepts an old address and a page of the new site', () => {
    expect(validateRedirect({ fromPath: '/a', toPath: '/catalog/b', note: '' })).toEqual({});
    expect(validateRedirect({ fromPath: '/a', toPath: '/uk/catalog/b', note: '' })).toEqual({});
  });

  it('refuses an empty target and the same address twice', () => {
    expect(validateRedirect({ fromPath: '/a', toPath: '?x', note: '' }).toPath).toBeDefined();
    expect(validateRedirect({ fromPath: '/a', toPath: '/UK/a/', note: '' }).toPath).toBe(
      'Стара і нова адреси однакові.',
    );
    expect(validateRedirect({ fromPath: ' ', toPath: '/', note: '' }).fromPath).toBeDefined();
  });
});
