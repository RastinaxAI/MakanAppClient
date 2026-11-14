import { ArrowUpLeft, BookOpen, Layers, Play } from "lucide-react";
import { SourceLink as Link } from "@/features/leads/source-link";
import { MediaImage } from "@/features/cms/media-image";
import { levels, hrefFor, type LearningContent } from "./types";

export function LearningCards({
  items,
  series,
  privatePreview = false,
}: {
  items: LearningContent[];
  series?: string;
  privatePreview?: boolean;
}) {
  return (
    <div className="grid gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
      {items.map((item) => {
        const image = item.media.find(
          (m) => m.id === item.payload.cover_media_id,
        );
        return (
          <article
            key={item.id}
            className="public-learning-card flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            {image ? (
              <div className="public-learning-cover">
                <MediaImage image={image} privatePreview={privatePreview} />
              </div>
            ) : (
              <div
                className={`public-learning-cover public-learning-cover-${item.kind}`}
                aria-hidden="true"
              >
                {item.kind === "video" ? (
                  <Play />
                ) : item.kind === "series" ? (
                  <Layers />
                ) : (
                  <BookOpen />
                )}
                <span>
                  {item.kind === "video"
                    ? "تماشا کنید"
                    : item.kind === "series"
                      ? "قدم به قدم"
                      : "بخوانید و یاد بگیرید"}
                </span>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {item.kind === "video"
                ? "ویدیو"
                : item.kind === "series"
                  ? "مجموعه"
                  : item.kind === "blog"
                    ? "مقاله وبلاگ"
                    : "راهنمای متنی"}{" "}
              · {levels[item.payload.level]}
            </p>
            <h3 className="text-xl font-semibold leading-8">
              <Link
                className="text-primary-hover"
                href={
                  privatePreview
                    ? `/admin/learn/preview/${item.id}?kind=${item.kind}`
                    : hrefFor(item, series)
                }
              >
                {item.payload.headline}
                <ArrowUpLeft
                  className="public-learning-arrow"
                  size={20}
                  aria-hidden="true"
                />
              </Link>
            </h3>
            <p className="flex-1 leading-8 text-muted-foreground">
              {item.payload.summary}
            </p>
            {item.kind !== "series" && (
              <p className="text-sm text-muted-foreground">
                {item.kind === "video"
                  ? `${Math.ceil((item.payload.duration_seconds || 0) / 60).toLocaleString("fa-IR")} دقیقه ویدیو`
                  : `${item.payload.estimated_minutes.toLocaleString("fa-IR")} دقیقه مطالعه`}
                {!!item.qualified_views &&
                  ` · ${item.qualified_views.toLocaleString("fa-IR")} بازدید واجد شرایط`}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
