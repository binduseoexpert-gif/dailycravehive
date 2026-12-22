import type { Metadata } from "next";
import Link from "next/link";
import { AUTHOR } from "@/lib/author";
import { ORGANIZATION } from "@/lib/organization";
import { formatDate, getAllPosts } from "@/lib/posts";

const SITE_URL = "https://www.dailycravehive.com";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: { absolute: "Alma Martin, Editor at Daily Crave Hive" },
  description:
    "Alma Martin is the editor at Daily Crave Hive. She reviews creator and adult platforms, fees, payouts, safety, and more, so readers get honest guides before they sign up.",
  alternates: { canonical: `${SITE_URL}/author/alma-martin` },
};

export default function AlmaMartinAuthorPage() {
  const posts = getAllPosts();
  const pageUrl = `${SITE_URL}/author/alma-martin`;

  const person = {
    "@type": "Person",
    name: AUTHOR.name,
    description: AUTHOR.bio,
    url: AUTHOR.url,
    jobTitle: AUTHOR.role,
    email: AUTHOR.email,
    sameAs: AUTHOR.sameAs,
    worksFor: {
      "@type": "Organization",
      name: ORGANIZATION.name,
      url: SITE_URL,
      sameAs: ORGANIZATION.sameAs,
    },
  };

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${AUTHOR.name}, Editor at Daily Crave Hive`,
    url: pageUrl,
    mainEntity: person,
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...person }) }}
      />

      <section className="bg-gradient-to-b from-pink-200 via-pink-300 to-pink-100 py-12">
        <div className="mx-auto w-full max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-[#1a1a2e] md:text-4xl">{AUTHOR.name}</h1>
          <p className="mt-3 text-[15px] text-[#1a1a2e]">{AUTHOR.role}</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4 py-14">
        <p className="text-base leading-relaxed text-gray-700">{AUTHOR.bio}</p>
        <p className="mt-4 text-base leading-relaxed text-gray-700">
          Her reviews follow the site{" "}
          <Link href="/editorial-policy" className="font-semibold text-[#c93842] underline">
            editorial policy
          </Link>
          : published fees, terms of service, official help centers, plus user and press
          reports. Rankings are not for sale.
        </p>
        <p className="mt-4 text-base leading-relaxed text-gray-700">
          Public profiles:{" "}
          <a
            href="https://www.indiehackers.com/AlmaMartin/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#c93842] underline"
          >
            Indie Hackers
          </a>
          ,{" "}
          <a
            href="https://medium.com/@almamartin"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#c93842] underline"
          >
            Medium
          </a>
          , and{" "}
          <a
            href="https://app.qwoted.com/sources/alma-martin"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#c93842] underline"
          >
            Qwoted
          </a>
          .
        </p>

        <h2 className="mb-6 mt-12 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
          Articles by {AUTHOR.name}
        </h2>
        <ul className="space-y-4">
          {posts.map((post) => (
            <li key={post.slug} className="border-b border-gray-200 pb-4">
              <Link href={`/${post.slug}`} className="text-[17px] font-semibold text-[#1a1a2e] hover:text-[#c93842]">
                {post.title}
              </Link>
              <p className="mt-1 text-sm text-[#595959]">
                {post.category} · {formatDate(post.updated || post.date)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
