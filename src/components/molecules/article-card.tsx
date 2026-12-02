import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArticleResponseDTO } from "@/lib/types/article";
import { getArticleTags } from "@/lib/types/article";
import { CategoryBadge } from "@/components/atoms/category-badge";
import { ArticleAuthor } from "@/components/molecules/article-author";
import { IMAGES } from "@/lib/constants/images";

interface ArticleCardProps {
  article: ArticleResponseDTO;
  className?: string;
}

// Memoized to prevent unnecessary re-renders in the ArticlesCarousel autoplay loop
export const ArticleCard = memo(function ArticleCard({
  article,
  className,
}: Readonly<ArticleCardProps>) {
  return (
    <Link
      href={`/artigos/${article.slug || article.id}`}
      className={`min-w-[calc(33.333%-16px)] group transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-xl p-2 ${className || ""}`}
    >
      <article className="relative h-full">
        {/* Image */}
        <div className="relative h-56 overflow-hidden mb-4">
          <Image
            src={article.coverUrl || IMAGES.PLACEHOLDER}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110 group-focus-visible:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity" />
        </div>

        {/* Content */}
        {getArticleTags(article).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {getArticleTags(article).map((tag) => (
              <CategoryBadge
                key={tag.id}
                category={tag.name}
                color={tag.color}
              />
            ))}
          </div>
        )}
        <h3 className="text-white text-base mt-2 leading-relaxed line-clamp-3 group-hover:text-neutral-300 group-focus-visible:text-neutral-300 transition-colors">
          {article.title}
        </h3>
        <ArticleAuthor author={article.author} className="mt-3 text-xs text-neutral-400" />

        {/* Read more indicator */}
        <div className="flex items-center gap-2 mt-4 text-neutral-500 text-sm opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
          <span>Ler artigo</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </article>
    </Link>
  );
});
