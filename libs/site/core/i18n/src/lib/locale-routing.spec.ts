import { routeLocalePath } from './locale-routing';

describe('routeLocalePath', () => {
  it('renders an address without a prefix as the Ukrainian page', () => {
    expect(routeLocalePath('/')).toEqual({ kind: 'rewrite', path: '/uk' });
    expect(routeLocalePath('/catalog/kurtky')).toEqual({
      kind: 'rewrite',
      path: '/uk/catalog/kurtky',
    });
    expect(routeLocalePath('/specodyag-litnij')).toEqual({
      kind: 'rewrite',
      path: '/uk/specodyag-litnij',
    });
    expect(routeLocalePath('/ukraina')).toEqual({ kind: 'rewrite', path: '/uk/ukraina' });
    expect(routeLocalePath('/rus')).toEqual({ kind: 'rewrite', path: '/uk/rus' });
  });

  it('sends the retired /uk prefix to the same page without it', () => {
    expect(routeLocalePath('/uk')).toEqual({ kind: 'redirect', path: '/' });
    expect(routeLocalePath('/uk/')).toEqual({ kind: 'redirect', path: '/' });
    expect(routeLocalePath('/uk/product/kostium-impuls')).toEqual({
      kind: 'redirect',
      path: '/product/kostium-impuls',
    });
  });

  it('leaves Russian pages as they are', () => {
    expect(routeLocalePath('/ru')).toEqual({ kind: 'pass' });
    expect(routeLocalePath('/ru/contacts')).toEqual({ kind: 'pass' });
  });
});
