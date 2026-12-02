const CONTACT_URL = "https://classiccrewcabs.com/pages/contact";

export function NoTrucksForSale({
  message = "We don't have any completed trucks for sale at the moment.",
}: {
  message?: string;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-navy/50 text-xs sm:text-sm uppercase tracking-[0.3em] mb-6">
        Trucks For Sale
      </p>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-navy max-w-2xl">
        {message}
      </h1>
      <p className="mt-4 text-navy/80 leading-relaxed max-w-xl">
        Contact us to start your build. Classic Crew Cabs specializes in
        frame-off restorations of 1967&ndash;1979 Ford crew cab trucks, built
        to your spec.
      </p>
      <a
        href={CONTACT_URL}
        className="mt-8 inline-block bg-red text-cream font-semibold uppercase tracking-wide text-sm sm:text-base px-6 py-3 sm:px-8 sm:py-4 hover:bg-red-dark transition-colors"
      >
        Start Your Build &rarr;
      </a>
    </div>
  );
}
