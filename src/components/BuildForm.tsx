"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { buildImageUrl } from "@/lib/image-url";
import { resizeAndUploadPhotos } from "@/lib/upload-photos";
import type { Build, BuildImage, PhotoCategory } from "@/lib/types";

const PHOTO_CATEGORY_GROUPS: { key: PhotoCategory; label: string }[] = [
  { key: "exterior", label: "Exterior" },
  { key: "interior", label: "Interior" },
  { key: "detail", label: "Mechanical" },
];

function SubmitButton({
  label,
  progress,
  pending,
}: {
  label: string;
  progress: string | null;
  pending: boolean;
}) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="submit"
        disabled={pending}
        className="bg-navy text-cream font-semibold uppercase tracking-wide px-6 py-3 hover:bg-navy-light transition-colors disabled:opacity-60"
      >
        {pending ? "Saving..." : label}
      </button>
      {pending && progress && (
        <span className="text-sm text-navy/60">{progress}</span>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wide text-navy/60 mb-1">
        {label}
        {required && <span className="text-red"> *</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className="w-full border border-navy/20 px-3 py-2 text-navy focus:outline-none focus:border-navy"
      />
    </div>
  );
}

export function BuildForm({
  action,
  build,
  existingImages,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  build?: Build;
  existingImages?: BuildImage[];
  submitLabel: string;
}) {
  const [category, setCategory] = useState(build?.category ?? "past_build");
  const [progress, setProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Photos are resized in the browser and uploaded straight to Supabase
  // Storage, so only text fields and storage paths reach the Render server.
  async function handleSubmit(formData: FormData) {
    setUploadError(null);
    // Existing builds keep photos in their own folder; new builds get a
    // fresh folder (each image row stores its full path, so this is fine).
    const folder = build?.id ?? crypto.randomUUID();

    const jobs = PHOTO_CATEGORY_GROUPS.map(({ key }) => ({
      key,
      files: (formData.getAll(`photos_${key}`) as File[]).filter(
        (f) => f && f.size > 0
      ),
    }));
    const total = jobs.reduce((n, j) => n + j.files.length, 0);
    let done = 0;

    try {
      for (const { key, files } of jobs) {
        formData.delete(`photos_${key}`);
        const paths = await resizeAndUploadPhotos(folder, files, (name) => {
          done += 1;
          setProgress(`Uploading photo ${done} of ${total} (${name})...`);
        });
        for (const p of paths) formData.append(`uploaded_photos_${key}`, p);
      }
    } catch (err) {
      setProgress(null);
      setUploadError(err instanceof Error ? err.message : String(err));
      return;
    }

    setProgress(total > 0 ? "Saving build..." : null);
    await action(formData);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const formData = new FormData(e.currentTarget);
        startTransition(() => handleSubmit(formData));
      }}
      className="max-w-3xl space-y-10"
    >
      {build && <input type="hidden" name="slug" value={build.slug} />}

      <div className="flex flex-wrap gap-6">
        <div>
          <label className="block text-xs uppercase tracking-wide text-navy/60 mb-1">
            Category
          </label>
          <select
            name="category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as "for_sale" | "past_build")
            }
            className="w-full max-w-xs border border-navy/20 px-3 py-2 text-navy focus:outline-none focus:border-navy bg-white"
          >
            <option value="for_sale">For Sale</option>
            <option value="past_build">Past Build</option>
          </select>
        </div>

        <label className="flex items-center gap-2 self-end py-2 text-sm text-navy">
          <input
            type="checkbox"
            name="is_hidden"
            defaultChecked={build?.is_hidden ?? false}
            className="accent-red h-4 w-4"
          />
          Hide from public site
        </label>

        {category === "for_sale" && (
          <div>
            <label className="block text-xs uppercase tracking-wide text-navy/60 mb-1">
              For Sale Section
            </label>
            <select
              name="sale_type"
              defaultValue={build?.sale_type ?? "turn_key"}
              className="w-full max-w-xs border border-navy/20 px-3 py-2 text-navy focus:outline-none focus:border-navy bg-white"
            >
              <option value="turn_key">Turn-Key</option>
              <option value="project">Project Trucks</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xs font-bold uppercase tracking-wide text-navy/40 mb-3">
          Main Page (shown on the listing card)
        </h2>
        <div className="space-y-4">
          <Field
            label="Title (optional — e.g. a nickname or edition name)"
            name="title"
            defaultValue={build?.title}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Field
              label="Year"
              name="year"
              type="number"
              defaultValue={build?.year}
              required
            />
            <Field
              label="Make"
              name="make"
              defaultValue={build?.make}
              required
            />
            <Field
              label="Model"
              name="model"
              defaultValue={build?.model}
              required
            />
            <Field
              label="Sub Model"
              name="package"
              defaultValue={build?.package}
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xs font-bold uppercase tracking-wide text-navy/40 mb-3">
          Detail Page (shown after &quot;View Details&quot;)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Field
            label="Exterior Color"
            name="exterior_color"
            defaultValue={build?.exterior_color}
          />
          <Field label="Engine" name="engine" defaultValue={build?.engine} />
          <Field
            label="Transmission"
            name="transmission"
            defaultValue={build?.transmission}
          />
          <Field label="Axles" name="axles" defaultValue={build?.axles} />
          <Field label="Brakes" name="brakes" defaultValue={build?.brakes} />
          <Field
            label="Interior"
            name="interior"
            defaultValue={build?.interior}
          />
          <Field
            label="Price (optional — leave blank to hide)"
            name="price"
            defaultValue={build?.price}
          />
        </div>

        <div className="mt-4">
          <label className="block text-xs uppercase tracking-wide text-navy/60 mb-1">
            Creature Comforts
          </label>
          <textarea
            name="creature_comforts"
            rows={3}
            defaultValue={build?.creature_comforts ?? ""}
            placeholder="A/C, power windows, heated seats, Bluetooth stereo..."
            className="w-full border border-navy/20 px-3 py-2 text-navy focus:outline-none focus:border-navy"
          />
        </div>

        <div className="mt-4">
          <label className="block text-xs uppercase tracking-wide text-navy/60 mb-1">
            Description{" "}
            <span className="text-navy/40 normal-case">
              (HTML tags allowed, e.g. &lt;b&gt;, &lt;i&gt;, &lt;a href=&quot;...&quot;&gt;,
              &lt;ul&gt;&lt;li&gt;, &lt;p&gt;)
            </span>
          </label>
          <textarea
            name="description"
            rows={8}
            defaultValue={build?.description ?? ""}
            className="w-full border border-navy/20 px-3 py-2 text-navy font-mono text-sm focus:outline-none focus:border-navy"
          />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-bold uppercase tracking-wide text-navy/40 mb-3">
          Photos
        </h2>
        <p className="text-xs text-navy/50 mb-4">
          The lead photo (marked below, or the first Exterior photo you
          upload) is used both on the listing card and as the opening photo
          on the detail page.
        </p>

        {PHOTO_CATEGORY_GROUPS.map(({ key, label }) => {
          const images = existingImages?.filter(
            (img) => img.photo_category === key
          );
          return (
            <div key={key} className="mb-6">
              <p className="text-xs uppercase tracking-wide text-navy/60 mb-2">
                {label} Photos
              </p>

              {images && images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
                  {images.map((image) => (
                    <div key={image.id} className="space-y-1">
                      <div className="relative aspect-square bg-white border border-navy/10">
                        <Image
                          src={buildImageUrl(image.storage_path)}
                          alt=""
                          fill
                          className="object-contain"
                          sizes="120px"
                        />
                      </div>
                      <label className="flex items-center justify-center gap-1 text-[0.65rem] uppercase tracking-wide text-navy/70">
                        <input
                          type="radio"
                          name="cover_image_id"
                          value={image.id}
                          defaultChecked={build?.cover_image_id === image.id}
                          className="accent-red"
                        />
                        Lead Photo
                      </label>
                      <label className="flex items-center justify-center gap-1 text-[0.65rem] uppercase tracking-wide text-red">
                        <input
                          type="checkbox"
                          name="delete_image"
                          value={image.id}
                          className="accent-red"
                        />
                        Remove
                      </label>
                    </div>
                  ))}
                </div>
              )}

              <input
                type="file"
                name={`photos_${key}`}
                accept="image/*"
                multiple
                className="w-full border border-navy/20 px-3 py-2 text-navy file:mr-4 file:border-0 file:bg-navy file:text-cream file:px-4 file:py-2 file:uppercase file:text-xs file:font-semibold"
              />
            </div>
          );
        })}
      </div>

      {uploadError && (
        <p className="text-sm text-red border border-red/30 bg-red/5 px-3 py-2">
          {uploadError} The build was not saved. Please try again.
        </p>
      )}

      <SubmitButton
        label={submitLabel}
        progress={progress}
        pending={pending}
      />
    </form>
  );
}
