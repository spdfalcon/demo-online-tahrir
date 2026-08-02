import { PlaceholderPage } from "@/components/placeholder-page";

export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const pathname = `/${slug.join("/")}`;
  return <PlaceholderPage pathname={pathname} />;
}
