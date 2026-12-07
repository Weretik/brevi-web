import { SITE_PATHS } from '@site/core/i18n';
import { buildPageMetadata } from '@site/core/seo';

import type { Locale } from '@site/core/i18n';
import type { Metadata } from 'next';

/** Title and description per locale; the layout template adds « — Brevi» to the title. */
export const DELIVERY_SEO_TEXT: Record<Locale, { title: string; description: string }> = {
  uk: {
    title: 'Доставка та оплата спецодягу по всій Україні',
    description:
      'Доставка спецодягу Brevi по всій Україні: Київ, Харків, Дніпро, Одеса, Львів. Нова Пошта і САТ, відправка до 3 днів, оплата на рахунок з ПДВ.',
  },
  ru: {
    title: 'Доставка и оплата спецодежды по всей Украине',
    description:
      'Доставка спецодежды Brevi по всей Украине: Киев, Харьков, Днепр, Одесса, Львов. Новая Почта и САТ, отправка до 3 дней, оплата на счёт с НДС.',
  },
};

export function buildDeliveryMetadata(locale: Locale): Metadata {
  return buildPageMetadata({
    locale,
    path: SITE_PATHS.deliveryAndPayment,
    ...DELIVERY_SEO_TEXT[locale],
  });
}
