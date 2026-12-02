import { getSiteMessage, type SiteMessageKey } from "@/lib/site-messages";

// Text is editable in Admin → Messages.
export async function NoTrucksForSale({
  messageKey = "no_trucks_for_sale",
}: {
  messageKey?: SiteMessageKey;
}) {
  const { heading, body, button_label, button_url } =
    await getSiteMessage(messageKey);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-navy/50 text-xs sm:text-sm uppercase tracking-[0.3em] mb-6">
        Trucks For Sale
      </p>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-navy max-w-2xl">
        {heading}
      </h1>
      {body && (
        <p className="mt-4 text-navy/80 leading-relaxed max-w-xl whitespace-pre-line">
          {body}
        </p>
      )}
      {button_label && button_url && (
        <a
          href={button_url}
          className="mt-8 inline-block bg-red text-cream font-semibold uppercase tracking-wide text-sm sm:text-base px-6 py-3 sm:px-8 sm:py-4 hover:bg-red-dark transition-colors"
        >
          {button_label} &rarr;
        </a>
      )}
    </div>
  );
}
