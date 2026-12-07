import type { DeliveryRegionsDictionary } from '../i18n/delivery-regions-dictionary';

/** How to order from another city: four numbered steps. */
export function DeliverySteps({ dictionary }: { dictionary: DeliveryRegionsDictionary['steps'] }) {
  return (
    <div className="grid gap-8">
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dictionary.items.map((step, index) => (
          <li
            key={step.title}
            className="grid content-start gap-3 rounded-xl border border-border p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.8125rem] font-semibold text-brand-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span aria-hidden className="flex-1 border-t-2 border-dashed border-brand-soft" />
            </div>
            <h3 className="text-xl leading-snug font-extrabold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
