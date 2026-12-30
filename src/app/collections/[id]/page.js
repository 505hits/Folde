import { notFound } from "next/navigation";
import DesignPage from "@/components/DesignPage";
import { designById } from "@/lib/design-catalog.mjs";
import { designMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const design = designById((await params).id);
  return design ? designMetadata("en", design) : { robots: { index: false } };
}

export default async function TemplateDetailPage({ params }) {
  const { id } = await params;
  if (!designById(id)) notFound();
  return <DesignPage id={id} locale="en" />;
}
