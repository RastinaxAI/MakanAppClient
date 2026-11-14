import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { SourceLink as Link } from "@/features/leads/source-link";
import { publicGet } from "@/lib/public-api";
import type { CmsPage } from "@/features/cms/types";
import type { LearningContent } from "./types";
import { LearningCards } from "./cards";

export async function FeaturedLearning() {
  const data = await publicGet<CmsPage<LearningContent>>(
    "learn/contents?featured=true&page_size=3",
  );
  return data.items.length ? (
    <section className="section-space" data-section="learning">
      <Container>
        <SectionHeading
          title="آموزش ماکان"
          description="راهنماهای منتخب برای شروع و استفاده بهتر از ماکان."
        />
        <LearningCards items={data.items} />
        <Link
          href="/learn"
          className="mt-6 inline-flex min-h-11 items-center text-primary-hover underline"
        >
          مشاهده همه آموزش‌ها
        </Link>
      </Container>
    </section>
  ) : null;
}
