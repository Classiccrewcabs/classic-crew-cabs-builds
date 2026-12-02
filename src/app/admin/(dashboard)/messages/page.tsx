import Link from "next/link";
import { getSiteMessage, SITE_MESSAGE_DEFS } from "@/lib/site-messages";
import { saveSiteMessage } from "@/app/admin/actions";

export const revalidate = 0;

const inputClass =
  "w-full border border-navy/20 px-3 py-2 text-navy focus:outline-none focus:border-navy";
const labelClass = "block text-xs uppercase tracking-wide text-navy/60 mb-1";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const messages = await Promise.all(
    SITE_MESSAGE_DEFS.map(async (def) => ({
      ...def,
      value: await getSiteMessage(def.key),
    }))
  );

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin"
        className="text-xs font-semibold uppercase tracking-wide text-navy/60 hover:text-navy"
      >
        &larr; Back to Builds
      </Link>
      <h1 className="mt-4 text-xl font-bold uppercase tracking-wide text-navy mb-2">
        Site Messages
      </h1>
      <p className="text-xs text-navy/50 mb-8">
        Changes show on the live site as soon as you save. Leave the button
        text blank to hide the button.
      </p>

      <div className="space-y-12">
        {messages.map(({ key, label, where, value }) => (
          <form
            key={key}
            action={saveSiteMessage}
            className="space-y-4 border border-navy/10 bg-white p-6"
          >
            <input type="hidden" name="key" value={key} />
            <div>
              <h2 className="font-bold uppercase tracking-wide text-navy">
                {label}
              </h2>
              <p className="text-xs text-navy/50 mt-1">{where}</p>
            </div>

            <div>
              <label className={labelClass}>
                Heading<span className="text-red"> *</span>
              </label>
              <input
                name="heading"
                required
                defaultValue={value.heading}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Message</label>
              <textarea
                name="body"
                rows={4}
                defaultValue={value.body}
                className={inputClass}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Button Text</label>
                <input
                  name="button_label"
                  defaultValue={value.button_label}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Button Link</label>
                <input
                  name="button_url"
                  type="text"
                  defaultValue={value.button_url}
                  placeholder="https://classiccrewcabs.com/pages/contact"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="bg-navy text-cream font-semibold uppercase tracking-wide px-6 py-3 hover:bg-navy-light transition-colors"
              >
                Save
              </button>
              {saved === key && (
                <span className="text-sm text-navy/60">Saved ✓</span>
              )}
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
