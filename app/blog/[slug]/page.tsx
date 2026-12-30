import fs from "node:fs"
import path from "node:path"
import { notFound } from "next/navigation"
import { Link } from "next-view-transitions"
import type { Metadata } from "next"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import rehypePrettyCode from "rehype-pretty-code"
import rehypeSlug from "rehype-slug"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import { SiteHeader } from "@/components/site-header"
import { Footer } from "@/components/footer"
import { formatDate } from "@/lib/format"
import { ReadingProgress } from "@/components/reading-progress"
import { mdxComponents } from "@/components/mdx-components"
import { getAllArticles, getArticleBySlug, getArticleTranslation, getRelatedArticles } from "@/lib/articles"
import { articleCopy } from "@/lib/content"

const SITE_URL = "https://nguyentran4896.github.io"

// Resolved at build time (static export). Each post can ship a bespoke 1200×630
// social card at public/articles/<slug>/og.png; posts without one fall back to
// the site-wide card. Regenerate cards with scripts/og-render.html — see the
// note in that file.
function ogImageFor(slug: string): string {
  const rel = `/articles/${slug}/og.png`
  const abs = path.join(process.cwd(), "public", rel)
  return fs.existsSync(abs) ? `${SITE_URL}${rel}` : `${SITE_URL}/opengraph-image.png`
}

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return getAllArticles().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return {}
  const translation = getArticleTranslation(article)
  const url = `${SITE_URL}/blog/${article.slug}/`
  const ogImage = ogImageFor(article.slug)
  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/blog/${article.slug}/`,
      languages: translation
        ? { [article.language]: url, [translation.language]: new URL(translation.href, SITE_URL).href }
        : undefined,
    },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.excerpt,
      locale: article.language === "vi" ? "vi_VN" : undefined,
      siteName: "Nguyen Tran",
      publishedTime: article.date,
      modifiedTime: article.date,
      authors: [`${SITE_URL}`],
      tags: article.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      site: "@nguyentran4896",
      creator: "@nguyentran4896",
      images: [ogImage],
    },
  }
}

function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) notFound()

  const translation = getArticleTranslation(article)
  const labels = articleCopy[article.language]
  const mins = readingTime(article.content)
  const url = `${SITE_URL}/blog/${article.slug}/`
  const ogImage = ogImageFor(article.slug)
  const related = getRelatedArticles(article.slug, 3)

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    // Article/BlogPosting rich results treat `image` as effectively required.
    image: [ogImage],
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: article.language,
    keywords: article.tags.join(", "),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    author: {
      "@type": "Person",
      name: "Nguyen Tran",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: "Nguyen Tran",
      url: SITE_URL,
    },
    wordCount: article.content.trim().split(/\s+/).length,
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Writing", item: `${SITE_URL}/blog/` },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  }

  return (
    <>
        <ReadingProgress />
        <SiteHeader />
        <main id="main" className="relative">
          <article className="relative" lang={article.language}>
            {/* Header — full-bleed editorial intro */}
            <header className="relative px-6 sm:px-10 md:px-12 pt-28 sm:pt-36 md:pt-44 pb-10 md:pb-16">
              <div className="max-w-[68ch] mx-auto">
                <div className="mb-10 flex flex-wrap items-center justify-between gap-4 text-sm">
                  <Link href="/blog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                    <span aria-hidden>←</span>
                    {labels.all}
                  </Link>
                  {translation && (
                    <Link
                      href={translation.href}
                      hrefLang={translation.language}
                      lang={translation.language}
                      className="text-accent-text underline underline-offset-4"
                    >
                      {articleCopy[translation.language].language}
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-8 font-mono text-xs tracking-[0.14em] uppercase text-muted-foreground">
                  <Link href="/#about" rel="author" className="text-accent-text underline underline-offset-4">
                    {labels.author}
                  </Link>
                  <span aria-hidden className="text-foreground/20">/</span>
                  <time dateTime={article.date}>{formatDate(article.date, article.language)}</time>
                  <span aria-hidden className="text-foreground/20">/</span>
                  <span>{mins} {labels.minutes}</span>
                  {article.tags.length > 0 && (
                    <>
                      <span aria-hidden className="text-foreground/20">/</span>
                      <span className="text-accent-text">{article.tags.join(" · ")}</span>
                    </>
                  )}
                </div>

                <h1
                  className="font-display leading-[1.03] tracking-tight text-[2.75rem] sm:text-6xl md:text-7xl text-balance"
                  style={{ viewTransitionName: `post-title-${article.slug}` }}
                >
                  {article.title}
                </h1>

                {article.excerpt && (
                  <p className="mt-7 sm:mt-9 text-[1.05rem] sm:text-lg md:text-xl leading-[1.55] text-foreground/65 font-light text-pretty">
                    {article.excerpt}
                  </p>
                )}
              </div>
            </header>

            {/* Body */}
            <div className="px-6 sm:px-10 md:px-12">
              <div className="max-w-[68ch] mx-auto pb-16 md:pb-24">
                <MDXRemote
                  source={article.content}
                  components={mdxComponents}
                  options={{
                    mdxOptions: {
                      remarkPlugins: [remarkGfm],
                      rehypePlugins: [
                        rehypeSlug,
                        [
                          rehypeAutolinkHeadings,
                          {
                            behavior: "append",
                            properties: {
                              className: ["heading-anchor"],
                              ariaLabel: "Permalink",
                            },
                            content: { type: "text", value: "#" },
                          },
                        ],
                        [
                          rehypePrettyCode,
                          {
                            theme: { light: "github-light", dark: "github-dark" },
                            keepBackground: false,
                          },
                        ],
                      ],
                    },
                  }}
                />
              </div>
            </div>

            {related.length > 0 && (
              <aside className="px-6 sm:px-10 md:px-12 pb-16 md:pb-20">
                <div className="max-w-[68ch] mx-auto pt-10 border-t border-border">
                  <p className="font-mono text-xs tracking-[0.3em] uppercase text-muted-foreground mb-8">
                    {labels.related}
                  </p>
                  <ul className="space-y-6">
                    {related.map((r) => (
                      <li key={r.slug} lang={r.language}>
                        <Link href={`/blog/${r.slug}`} className="group block">
                          <h3 className="font-display text-2xl md:text-3xl leading-tight text-foreground group-hover:text-accent-text transition-colors">
                            {r.title}
                          </h3>
                          {r.excerpt && (
                            <p className="mt-2 text-sm md:text-[0.95rem] leading-relaxed text-foreground/55">
                              {r.excerpt}
                            </p>
                          )}
                          <span className="mt-3 inline-block font-mono text-xs tracking-[0.3em] uppercase text-muted-foreground">
                            {formatDate(r.date, r.language)}
                            {r.tags.length > 0 && (
                              <>
                                <span aria-hidden className="mx-2 text-foreground/20">/</span>
                                <span className="text-accent-text">{r.tags.join(" · ")}</span>
                              </>
                            )}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}
          </article>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
          />
        </main>
        <Footer />
    </>
  )
}
