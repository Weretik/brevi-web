import { SITE_PATHS, localizedPath } from '@site/core/i18n';
import { JsonLd, buildBreadcrumbJsonLd } from '@site/core/seo';
import {
  DeliveryAcrossUkraine,
  DeliveryCities,
  DeliveryContact,
  DeliveryOptions,
  DeliveryPayment,
  DeliverySteps,
  getDeliveryDictionary,
  getDeliveryRegionsDictionary,
} from '@site/delivery/ui';
import { loadSiteCompany } from '@site/settings/data-access';
import { PageHeader, PageSection } from '@site/shared/ui';

import type { Locale } from '@site/core/i18n';

/**
 * «Доставка та оплата» page in the order of the live `brevi.com.ua` page: delivery, how to order from another city, payment with the bank
 * details, the map «Працюємо по всій Україні», the cities with links to their pages, and whom to call. Holds what the former «Регіони» page had. The text is in the delivery dictionary, the facts come from «Контакти та компанія».
 */
export async function DeliveryPage({ locale }: { locale: Locale }) {
  const company = await loadSiteCompany();
  const dictionary = getDeliveryDictionary(locale);
  const regions = getDeliveryRegionsDictionary(locale);
  const breadcrumbs = [
    { name: dictionary.home, href: localizedPath(locale) },
    { name: dictionary.breadcrumb, href: localizedPath(locale, SITE_PATHS.deliveryAndPayment) },
  ];

  return (
    <div className="grid gap-14 pb-4 sm:gap-16">
      <PageHeader
        breadcrumbs={breadcrumbs}
        breadcrumbsLabel={dictionary.breadcrumbsLabel}
        label={dictionary.label}
        title={dictionary.title}
        lead={dictionary.lead}
      />

      <PageSection
        id="delivery"
        title={dictionary.delivery.title}
        label={{ index: '02', text: dictionary.delivery.label }}
      >
        <DeliveryOptions dictionary={dictionary.delivery} />
      </PageSection>

      <PageSection
        id="order-steps"
        title={regions.steps.title}
        label={{ index: '03', text: regions.steps.label }}
      >
        <DeliverySteps dictionary={regions.steps} />
      </PageSection>

      <PageSection
        id="payment"
        title={dictionary.payment.title}
        label={{ index: '04', text: dictionary.payment.label }}
      >
        <DeliveryPayment company={company} locale={locale} dictionary={dictionary.payment} />
      </PageSection>

      <DeliveryAcrossUkraine id="across-ukraine" index="05" dictionary={dictionary.acrossUkraine} />

      <PageSection
        id="cities"
        title={regions.cities.title}
        label={{ index: '06', text: regions.cities.label }}
      >
        <DeliveryCities dictionary={regions.cities} locale={locale} />
      </PageSection>

      <DeliveryContact
        company={company}
        id="delivery-contact"
        dictionary={dictionary.contact}
        contactsHref={localizedPath(locale, SITE_PATHS.contacts)}
      />

      <JsonLd
        data={buildBreadcrumbJsonLd(
          breadcrumbs.map((item) => ({ name: item.name, path: item.href })),
        )}
      />
    </div>
  );
}
