import { createClient } from "@/lib/supabase/server";
import type { BuildCategory, BuildWithImages } from "@/lib/types";

export { buildImageUrl } from "@/lib/image-url";

/**
 * Builds for a category. Hidden builds are left out unless
 * `includeHidden` is set (the admin dashboard uses that).
 */
export async function getBuilds(
  category?: BuildCategory,
  { includeHidden = false }: { includeHidden?: boolean } = {}
): Promise<BuildWithImages[]> {
  const supabase = await createClient();
  let query = supabase
    .from("builds")
    .select("*, build_images!build_images_build_id_fkey(*)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }
  if (!includeHidden) {
    query = query.eq("is_hidden", false);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []).map((build) => ({
    ...build,
    build_images: [...build.build_images].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));
}

export async function getBuildBySlug(
  slug: string
): Promise<BuildWithImages | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("builds")
    .select("*, build_images!build_images_build_id_fkey(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  // Hidden builds 404 for the public, but a logged-in admin can still
  // preview them (e.g. via the "View" link on the dashboard).
  if (data.is_hidden) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
  }

  return {
    ...data,
    build_images: [...data.build_images].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  };
}
