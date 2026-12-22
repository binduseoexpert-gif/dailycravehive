import type { Metadata } from "next";
import Link from "next/link";
import { AUTHOR } from "@/lib/author";
import { ORGANIZATION } from "@/lib/organization";

const SITE_URL = "https://www.dailycravehive.com";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: { absolute: "Editorial Policy and Review Method" },
  description:
    "How Daily Crave Hive researches creator platforms: published fees, terms, help centers, user and press reports, scoring, affiliates, and updates.",
  alternates: { canonical: `${SITE_URL}/editorial-policy` },
};

export default function EditorialPolicyPage() {
  const pageUrl = `${SITE_URL}/editorial-policy`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Editorial Policy and Review Method",
    url: pageUrl,
    description:
      "How Daily Crave Hive researches and reviews creator platforms using published fees, terms, help centers, and user and press reports.",
    isPartOf: { "@type": "WebSite", name: "Daily Crave Hive", url: SITE_URL },
    about: { "@type": "Organization", name: ORGANIZATION.name, url: SITE_URL, sameAs: ORGANIZATION.sameAs },
    author: {
      "@type": "Person",
      name: AUTHOR.name,
      url: AUTHOR.url,
      sameAs: AUTHOR.sameAs,
    },
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <section className="bg-gradient-to-b from-pink-200 via-pink-300 to-pink-100 py-12">
        <div className="mx-auto w-full max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-[#1a1a2e] md:text-4xl">Editorial Policy</h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] text-[#1a1a2e]">
            How Daily Crave Hive researches and reviews creator and adult platforms.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl space-y-10 px-4 py-14 text-base leading-relaxed text-gray-700">
        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            Who writes the reviews
          </h2>
          <p>
            Daily Crave Hive is edited by{" "}
            <Link href={AUTHOR.path} className="font-semibold text-[#c93842] underline">
              Alma Martin
            </Link>
            . {AUTHOR.bio} Rankings are not for sale.
          </p>
        </div>

        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            How we research a platform
          </h2>
          <p>
            Reviews and guides are built from sources a reader can check. We start with each
            platform&apos;s published fees, terms of service, and official help-center articles.
            We then read user reports and press coverage, and we label anything we could not
            confirm on an official page.
          </p>
          <p className="mt-4">
            We do not claim hands-on testing of creator accounts, payouts, or verification
            flows. If a figure is missing from official pages, we say so. We do not invent
            earnings, wait times, or policy details.
          </p>
        </div>

        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            Scoring criteria
          </h2>
          <p>
            When a review shows a score, it uses the same editorial criteria: fees and value,
            payouts, safety and verification, results for new creators, and overall fit.
            Scores are our assessment of those published terms and reports. They are not
            paid placements, and they are not a promise of income.
          </p>
          <p className="mt-4">
            Some reviews explain fees and rules without publishing a numeric score. In those
            cases we do not add a rating in structured data.
          </p>
        </div>

        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            Affiliate disclosure
          </h2>
          <p>
            Some articles contain affiliate links. If a reader signs up or buys through those
            links, Daily Crave Hive may earn a commission at no extra cost to the reader.
            Affiliate relationships do not change scores, rankings, or recommendations.
            Details are on our{" "}
            <Link href="/affiliate-disclosure" className="font-semibold text-[#c93842] underline">
              affiliate disclosure
            </Link>{" "}
            page.
          </p>
        </div>

        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            Update cadence
          </h2>
          <p>
            Fees, payout holds, and verification rules change. We revisit reviews and guides
            when official pages change, and each article shows its published and updated
            dates. The cross-platform fee table is maintained as a living benchmark and is
            rechecked against official sources.
          </p>
        </div>

        <div>
          <h2 className="mb-4 border-l-4 border-[#E8505B] pl-4 text-2xl font-bold text-[#1a1a2e]">
            Corrections
          </h2>
          <p>
            If you spot an outdated fee, a broken source, or a factual error, use the{" "}
            <Link href="/contact" className="font-semibold text-[#c93842] underline">
              contact page
            </Link>
            . We correct the article and update the date when the official source supports
            the change. Guest contributions follow the{" "}
            <Link href="/write-for-us" className="font-semibold text-[#c93842] underline">
              write for us
            </Link>{" "}
            guidelines.
          </p>
        </div>
      </section>
    </div>
  );
}
