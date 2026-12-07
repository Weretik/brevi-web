import { localizedPath, localizedPaths, stripLocale, switchLocalePath } from './localized-path';

describe('localized paths', () => {
  it('gives Ukrainian pages no prefix and Russian pages /ru, without a trailing slash', () => {
    expect(localizedPath('uk')).toBe('/');
    expect(localizedPath('ru')).toBe('/ru');
    expect(localizedPath('uk', 'contacts?tab=map')).toBe('/contacts');
    expect(localizedPath('ru', '/catalog/products/')).toBe('/ru/catalog/products');
  });

  it('strips only a supported locale prefix, the retired /uk included', () => {
    expect(stripLocale('/ru/contacts')).toBe('/contacts');
    expect(stripLocale('/uk/contacts')).toBe('/contacts');
    expect(stripLocale('/ru')).toBe('/');
    expect(stripLocale('/contacts')).toBe('/contacts');
    expect(stripLocale('/')).toBe('/');
    expect(stripLocale('/en/contacts')).toBe('/en/contacts');
  });

  it('switches the language of the same page', () => {
    expect(switchLocalePath('/product/kostium-impuls', 'ru')).toBe('/ru/product/kostium-impuls');
    expect(switchLocalePath('/ru/product/kostium-impuls', 'uk')).toBe('/product/kostium-impuls');
    expect(switchLocalePath('/ru', 'uk')).toBe('/');
    expect(switchLocalePath('/', 'ru')).toBe('/ru');
  });

  it('lists the page in every locale', () => {
    expect(localizedPaths('/order-in-bulk')).toEqual({
      uk: '/order-in-bulk',
      ru: '/ru/order-in-bulk',
    });
  });
});
