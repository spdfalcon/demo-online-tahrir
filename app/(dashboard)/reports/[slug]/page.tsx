import { notFound } from "next/navigation";
import { ReportPage } from "@/components/reports/report-page";
import { reportMap, reportSlugs } from "@/lib/reports/definitions";

export function generateStaticParams() {
  return reportSlugs.map((slug) => ({ slug }));
}

export default async function ReportsRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!reportMap[slug]) notFound();
  return <ReportPage slug={slug} />;
}
