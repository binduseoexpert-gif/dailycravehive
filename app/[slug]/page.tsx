import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllPostSlugs, getAllPosts, getPostBySlug, formatDate } from "@/lib/posts";
import { AUTHOR } from "@/lib/author";
import { ORGANIZATION } from "@/lib/organization";
import { getImageDimensions } from "@/lib/image-dimensions";
import AuthorBox from "@/components/AuthorBox";
import AffiliateCTA from "@/components/AffiliateCTA";

const SITE_URL = "https://www.dailycravehive.com";

export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 86400;

// Slugify function to generate IDs from heading text
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/\s+/g, '-')      // Replace spaces with hyphens
    .replace(/-+/g, '-')       // Replace multiple hyphens with single
    .trim();
}

export async function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Not Found" };

  const postUrl = `${SITE_URL}/${slug}`;
  const ogImage = post.thumbnail
    ? `${SITE_URL}${post.thumbnail}`
    : `${SITE_URL}/images/og-default.webp`;

    return {
      title: post.metaTitle ? { absolute: post.metaTitle } : post.title,
      description: post.metaDescription || post.excerpt,
      keywords: post.keywords || [],
    alternates: { canonical: postUrl },
    openGraph: {
      type: "article",
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      url: postUrl,
      siteName: "Daily Crave Hive",
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      section: post.category,
      authors: [AUTHOR.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

function extractFAQs(content: string) {
  const faqs: { question: string; answer: string }[] = [];

  // Format 1: HTML <details><summary>Q</summary><p>A</p></details>
  const htmlRegex = /<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = htmlRegex.exec(content)) !== null) {
    const question = match[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const answer = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (question && answer) faqs.push({ question, answer });
  }

  // If HTML format found FAQs, return them
  if (faqs.length > 0) return faqs;

  // Format 2 (fallback): markdown **Question?** + paragraph
  const faqSection = content.split(/##\s*Frequently Asked Questions/i)[1];
  if (!faqSection) return faqs;
  const faqBlock = faqSection.split(/\n##\s/)[0];
  const mdRegex = /\*\*(.+?\?)\*\*\s*\n+([\s\S]*?)(?=\n\*\*.+?\?\*\*|\n##|$)/g;
  while ((match = mdRegex.exec(faqBlock)) !== null) {
    const question = match[1].replace(/<[^>]+>/g, "").trim();
    const answer = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs;
}

function extractVisibleScore(content: string): { value: string; best: string } | null {
  // Only use a score that the page itself displays.
  const overallOutOf5 = content.match(/Overall[\s\S]{0,120}?\**\s*([\d.]+)\s*\/\s*5/i);
  if (overallOutOf5) return { value: overallOutOf5[1], best: "5" };
  const earnsOutOf5 = content.match(/earns a \*\*([\d.]+) out of 5\*\*/i);
  if (earnsOutOf5) return { value: earnsOutOf5[1], best: "5" };
  const outOf10 = content.match(/Final Score:\s*\**\s*([\d.]+)\s*\/\s*10/i);
  if (outOf10) return { value: outOf10[1], best: "10" };
  return null;
}

function extractRankedItems(content: string): { position: number; name: string }[] {
  const items: { position: number; name: string }[] = [];
  const regex = /^###\s+(\d+)\.\s+(.+?)(?:\s+[—–-]{1,2}\s+.*)?$/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    items.push({ position: parseInt(match[1], 10), name: match[2].trim() });
  }
  return items;
}

const components = {
  AffiliateCTA,
  h2: (props: React.HTMLAttributes<HTMLHeadingElement> & { children: React.ReactNode }) => {
    const id = slugify(String(props.children));
    return (
      <h2 
        id={id}
        className="mb-4 mt-12 border-b border-[#E8505B] pb-3 text-[26px] font-bold text-[#E8505B]" 
        {...props} 
      />
    );
  },
  h3: (props: React.HTMLAttributes<HTMLHeadingElement> & { children: React.ReactNode }) => {
    const id = slugify(String(props.children));
    return (
      <h3 
        id={id}
        className="mb-3 mt-8 text-[22px] font-bold text-[#1a1a2e]" 
        {...props} 
      />
    );
  },
  h4: (props: React.HTMLAttributes<HTMLHeadingElement> & { children: React.ReactNode }) => {
    const id = slugify(String(props.children));
    return (
      <h4 
        id={id}
        className="mb-2 mt-6 text-[16px] font-bold text-[#1a1a2e]" 
        {...props} 
      />
    );
  },
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-5 text-[17px] leading-[1.85] text-[#1a1a2e] prose-inherit" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-5 list-disc space-y-2 pl-6 text-[17px] leading-[1.85] text-[#1a1a2e]" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-5 list-decimal space-y-2 pl-6 text-[17px] leading-[1.85] text-[#1a1a2e]" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-[1.85]" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-bold text-[#1a1a2e]" {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const href = props.href || "";
    // Flag FeetFinder affiliate links + common affiliate query params (rel=sponsored).
    const isAffiliate =
      /feetfinder\.com\/affiliate/i.test(href) ||
      /[?&#]af_id=/i.test(href) ||
      /feetfinder\.com\/[^\s"']*[?&](ref|aff|affiliate)=/i.test(href) ||
      /[?&#](utm_medium=affiliate|ref=aff)/i.test(href);
    const isExternal = /^https?:\/\//i.test(href) && !href.includes("dailycravehive.com");
    return (
      <a
        className="text-[#c93842] underline hover:text-[#9f1d27]"
        {...(isExternal ? { target: "_blank" } : {})}
        {...(isAffiliate
          ? { rel: "sponsored noopener noreferrer" }
          : isExternal
          ? { rel: "noopener noreferrer" }
          : {})}
        {...props}
      />
    );
  },
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote className="my-6 border-l-4 border-[#E8505B] bg-[#FDF0F1] py-5 pl-6 pr-5 text-[15px] leading-[1.8] text-[#444450] rounded-r-lg" {...props} />
  ),
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-8 border-t border-[#e8e8f0]" {...props} />
  ),
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    const src = typeof props.src === "string" ? props.src : undefined;
    const dims = getImageDimensions(src);
    return (
      // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
      <img
        className="my-6 w-full rounded-lg border border-gray-200 shadow-sm"
        loading="lazy"
        {...props}
        width={props.width ?? dims?.width}
        height={props.height ?? dims?.height}
      />
    );
  },
  table: (props: React.TableHTMLAttributes<HTMLTableElement>) => {
    return (
      <div
        style={{
          display: "block",
          maxWidth: "100%",
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          marginTop: "32px",
          marginBottom: "32px",
          borderRadius: "10px",
          border: "2px solid #1a1a2e",
        }}
      >
        <table
          style={{
            width: "100%",
            tableLayout: "auto",
            margin: 0,
            border: "none",
            borderRadius: 0,
            boxShadow: "none",
            borderCollapse: "collapse",
          }}
          {...props}
        />
      </div>
    );
  },
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead style={{ backgroundColor: "#1a1a2e" }} {...props} />
  ),
  th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <th
      style={{
        padding: "14px 18px",
        textAlign: "left",
        fontSize: "15px",
        fontWeight: 700,
        color: "#ffffff",
        borderBottom: "3px solid #E8505B",
        verticalAlign: "middle",
        whiteSpace: "nowrap",
      }}
      {...props}
    />
  ),
  td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
    <td
      style={{
        padding: "12px 18px",
        textAlign: "left",
        fontSize: "15px",
        color: "#1a1a2e",
        borderBottom: "1px solid #e8e8f0",
        verticalAlign: "top",
        lineHeight: 1.6,
      }}
      {...props}
    />
  ),
};

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const postUrl = `${SITE_URL}/${slug}`;
  const ogImage = post.thumbnail ? `${SITE_URL}${post.thumbnail}` : `${SITE_URL}/images/og-default.webp`;

  const personSchema = {
    "@type": "Person",
    name: AUTHOR.name,
    description: AUTHOR.bio,
    url: AUTHOR.url,
    jobTitle: AUTHOR.role,
    sameAs: AUTHOR.sameAs,
    worksFor: { "@type": "Organization", name: ORGANIZATION.name, url: SITE_URL, sameAs: ORGANIZATION.sameAs },
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: ogImage,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: personSchema,
    publisher: {
      "@type": "Organization",
      name: ORGANIZATION.name,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.webp` },
      sameAs: ORGANIZATION.sameAs,
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    url: postUrl,
    articleSection: post.category,
    wordCount: post.content.split(/\s+/).length,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: post.category, item: `${SITE_URL}/category/${post.categorySlug}` },
      { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
    ],
  };

  const faqs = extractFAQs(post.content);
  const faqSchema = faqs.length > 0
    ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) }
    : null;

  const visibleScore = extractVisibleScore(post.content);
  const isReviewPost = /\breview\b/i.test(post.title);
  const toolName = isReviewPost ? post.title.split(/\s+Review/i)[0].trim() : null;
  const reviewSchema = isReviewPost && visibleScore && toolName
    ? { "@context": "https://schema.org", "@type": "Review", itemReviewed: { "@type": "Organization", name: toolName }, author: personSchema, reviewRating: { "@type": "Rating", ratingValue: visibleScore.value, bestRating: visibleScore.best, worstRating: "1" }, publisher: { "@type": "Organization", name: ORGANIZATION.name, url: SITE_URL, sameAs: ORGANIZATION.sameAs }, datePublished: post.date, dateModified: post.updated || post.date, url: postUrl }
    : null;
  const thumbnailDims = getImageDimensions(post.thumbnail);

  const rankedItems = post.categorySlug === "best-of" ? extractRankedItems(post.content) : [];
  const itemListSchema = rankedItems.length > 1
    ? { "@context": "https://schema.org", "@type": "ItemList", name: post.title, url: postUrl, numberOfItems: rankedItems.length, itemListElement: rankedItems.map((item) => ({ "@type": "ListItem", position: item.position, name: item.name })) }
    : null;

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      {reviewSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }} />}
      {itemListSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />}

      {/* Breadcrumb */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-[#4b5563]">
            <Link href="/" className="hover:text-[#E8505B]">Home</Link>
            <span>»</span>
            <Link href={"/category/" + post.categorySlug} className="hover:text-[#E8505B]">{post.category}</Link>
          </nav>
        </div>
      </div>

      {/* Article Header */}
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-4 pt-8">
          <h1 className="text-[28px] font-bold leading-tight text-[#1a1a2e] md:text-[36px]">{post.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 pb-5 text-[13px] text-[#595959]">
          <Link href={AUTHOR.path} className="flex items-center gap-2 hover:opacity-80 transition">
              <span className="inline-block h-6 w-6 rounded-full bg-[#c93842] text-center text-xs leading-6 text-white">{AUTHOR.name.charAt(0)}</span>
              <span className="font-medium text-[#555] hover:text-[#c93842] transition">{AUTHOR.name}</span>
            </Link>
            <Link href="/editorial-policy" className="font-medium text-[#c93842] underline">
              Editorial policy
            </Link>
            <span>
              {post.updated
                ? `Published: ${formatDate(post.date)} · Updated: ${formatDate(post.updated)}`
                : `Last Updated: ${formatDate(post.date)}`}
            </span>
          </div>
          {post.thumbnail && (
            <figure className="mb-4">
              <link rel="preload" as="image" href={post.thumbnail} fetchPriority="high" />
              <img
                src={post.thumbnail}
                alt={post.title}
                width={thumbnailDims?.width ?? 1200}
                height={thumbnailDims?.height ?? 630}
                fetchPriority="high"
                decoding="async"
                className="w-full rounded-lg"
              />
              {post.thumbnailCaption && (
                <figcaption className="mt-2 text-center text-[13px] italic text-[#666680]">
                  {post.thumbnailCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-[#F7F4F2]">
        <div className="mx-auto max-w-4xl px-4 py-6">
          <div className="rounded-2xl bg-white px-4 pt-2 pb-4 sm:px-6 sm:pt-3 sm:pb-6 md:px-10 md:pt-4 md:pb-10 shadow-sm ring-1 ring-gray-200">
            <article className="mx-auto max-w-3xl py-4">
              <MDXRemote source={post.content} components={components} />

              <div className="mt-10 rounded-lg border border-gray-200 bg-gray-50 p-5 text-[13px] leading-relaxed text-[#666]">
                <strong className="text-[#1a1a2e]">Disclosure: </strong>
                This article may contain affiliate links, which means we may earn a commission if you make a purchase, at no extra cost to you. This never influences our research or opinions. Pricing and details may change over time; always verify on the official website before making a decision. See our <Link href="/editorial-policy" className="text-[#c93842] underline">editorial policy</Link> and <Link href="/affiliate-disclosure" className="text-[#c93842] underline">affiliate disclosure</Link>.
              </div>

              <AuthorBox />
            </article>
          </div>

          {/* Related posts */}
          {(() => {
            const relatedPosts = getAllPosts()
              .filter((p) => p.categorySlug === post.categorySlug && p.slug !== slug)
              .slice(0, 3);
            if (relatedPosts.length === 0) return null;
            return (
              <div className="mx-auto max-w-4xl px-4 py-10">
                <h2 style={{ fontSize: "22px", fontWeight: 700, color: "#E8505B", marginBottom: "24px", borderBottom: "2px solid #E8505B", paddingBottom: "12px" }}>You May Also Like:</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedPosts.map((rp) => (
                    <div key={rp.slug}>
                      {rp.thumbnail && (
                        <Link href={`/${rp.slug}`}>
                          <img src={rp.thumbnail} alt={rp.title} width={getImageDimensions(rp.thumbnail)?.width ?? 1200} height={getImageDimensions(rp.thumbnail)?.height ?? 630} loading="lazy" style={{ width: "100%", borderRadius: "8px", marginBottom: "12px", aspectRatio: "16/9", objectFit: "cover" }} />
                        </Link>
                      )}
                      <Link href={`/${rp.slug}`} style={{ textDecoration: "none" }}>
                        <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#1a1a2e", lineHeight: 1.4, marginBottom: "8px" }}>{rp.title}</h3>
                      </Link>
                      <p style={{ fontSize: "12px", color: "#595959", marginBottom: "8px" }}>{formatDate(rp.date)} /// No Comments</p>
                      <Link href={`/${rp.slug}`} style={{ fontSize: "14px", color: "#c93842", textDecoration: "none", fontWeight: 600 }}>Read More »</Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}