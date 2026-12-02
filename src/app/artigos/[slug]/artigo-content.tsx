"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Header } from "@/components/organisms/header";
import { Footer } from "@/components/organisms/footer";
import { CategoryBadge } from "@/components/atoms/category-badge";
import { ReadingProgress } from "@/components/atoms/reading-progress";
import { useArticle } from "@/features/articles/hooks/useArticle";
import { sanitizeHtml } from "@/lib/utils/sanitizer";
import { getArticleTags, type TagResponseDTO } from "@/lib/types/article";
import { ROUTES } from "@/lib/config/routes";
import { articlesService } from "@/services/articles.service";
import { ArticleAuthor } from "@/components/molecules/article-author";

interface ArtigoContentProps {
  slug: string;
}

export function ArtigoContent({ slug }: ArtigoContentProps) {
  const router = useRouter();
  const { article, isLoading, error } = useArticle(slug);

  useEffect(() => {
    if (!isLoading && (error || (!article && !isLoading))) {
      router.replace(ROUTES.PUBLIC.ARTIGOS);
    }
  }, [isLoading, error, article, router]);

  useEffect(() => {
    if (article?.id) {
      articlesService.recordView(article.id);
    }
  }, [article?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Header />
        <div className="h-2 bg-primary" />
        <section className="bg-black py-12">
          <div className="container mx-auto px-6 md:px-12 lg:px-24 max-w-5xl space-y-6 animate-pulse">
            <div className="h-4 w-32 bg-white/10 rounded" />
            <div className="h-10 w-3/4 bg-white/10 rounded" />
            <div className="h-5 w-1/2 bg-white/10 rounded" />
            <div className="aspect-video w-full bg-white/10 rounded-xl" />
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  if (!article) return null;

  const tags = getArticleTags(article);
  const sanitizedContent = article.content ? sanitizeHtml(article.content) : "";

  return (
    <div className="min-h-screen bg-black text-white">
      <ReadingProgress />
      <Header />

      <div className="h-2 bg-primary" />

      {/* Article Header */}
      <section className="bg-black py-12">
        <div className="container mx-auto px-6 md:px-12 lg:px-24 max-w-5xl">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <ol className="flex items-center gap-1 text-sm text-muted-foreground">
              <li>
                <Link
                  href={ROUTES.PUBLIC.HOME}
                  className="hover:text-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link
                  href={ROUTES.PUBLIC.ARTIGOS}
                  className="hover:text-primary transition-colors"
                >
                  Artigos
                </Link>
              </li>
            </ol>
          </nav>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {tags.map((tag: TagResponseDTO) => (
                <CategoryBadge
                  key={tag.id}
                  category={tag.name}
                  color={tag.color}
                />
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight mb-6 max-w-3xl">
            {article.title}
          </h1>

          {/* Briefing + Author + Date */}
          <div className="flex flex-col gap-4 text-sm text-muted-foreground mb-2">
            {article.briefing && (
              <p className="text-lg mb-2 font-thin leading-relaxed">
                {article.briefing}
              </p>
            )}
            <div className="flex gap-4 items-center">
              <ArticleAuthor
                author={article.author}
                label="Autor:"
                size="sm"
                nameClassName="text-primary"
              />
              {article.publishedAt && (
                <>
                  <span className="w-1 h-1 rounded-full bg-neutral-600" />
                  <p>
                    {format(
                      new Date(article.publishedAt),
                      "dd 'de' MMMM 'de' yyyy",
                      {
                        locale: ptBR,
                      },
                    )}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Cover Image */}
          {/* {article.coverUrl && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8">
              <img
                src={article.coverUrl}
                alt={article.title}
                className="object-cover w-full h-full"
              />
            </div>
          )} */}
        </div>
      </section>

      {/* Article Content */}
      <section className="bg-secondary text-white py-12">
        <div className="container mx-auto px-6 md:px-12 lg:px-24 max-w-5xl">
          {sanitizedContent && (
            <div
              className="prose prose-invert max-w-none prose-custom prose-p:text-gray-300 prose-headings:text-white prose-a:text-primary hover:prose-a:text-primary/80"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />
          )}

          <div className="border-t border-gray-300 my-12" />

          <Link
            href={ROUTES.PUBLIC.ARTIGOS}
            className="inline-block text-sm font-medium text-white hover:text-primary transition-colors"
          >
            VOLTAR
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
