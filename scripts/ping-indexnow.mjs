#!/usr/bin/env node
/**
 * Submit Daily Crave Hive URLs to IndexNow.
 *
 * Usage:
 *   npm run indexnow              # ping every sitemap URL
 *   npm run indexnow -- --all     # same as above
 *   npm run indexnow -- /mym-review /editorial-policy
 *   npm run indexnow -- --urls https://www.dailycravehive.com/about
 *
 * Run this after a publish or update, once the live site is serving the new pages
 * and the key file at /<key>.txt.
 */

import fs from "fs";
import path from "path";

const HOST = "www.dailycravehive.com";
const SITE_URL = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const PUBLIC_DIR = path.join(process.cwd(), "public");

function readKey() {
  const files = fs.readdirSync(PUBLIC_DIR).filter((name) => /^[a-f0-9]{8,128}\.txt$/i.test(name));
  if (files.length !== 1) {
    throw new Error(`Expected exactly one IndexNow key file in /public, found: ${files.join(", ") || "none"}`);
  }
  const key = fs.readFileSync(path.join(PUBLIC_DIR, files[0]), "utf8").trim();
  if (!key || `${key}.txt` !== files[0]) {
    throw new Error(`IndexNow key file ${files[0]} must contain only the key`);
  }
  return { key, keyLocation: `${SITE_URL}/${files[0]}` };
}

function normalizeUrl(value) {
  if (!value) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  const pathName = value.startsWith("/") ? value : `/${value}`;
  return `${SITE_URL}${pathName}`;
}

async function urlsFromSitemap() {
  const res = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!res.ok) {
    throw new Error(`Could not fetch sitemap.xml (${res.status}). Pass URLs explicitly if the site is not live yet.`);
  }
  const xml = await res.text();
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) => match[1].trim());
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== "--all" && arg !== "--urls");
  const { key, keyLocation } = readKey();
  const urlList = args.length > 0 ? args.map(normalizeUrl).filter(Boolean) : await urlsFromSitemap();

  if (urlList.length === 0) {
    throw new Error("No URLs to submit");
  }

  const body = {
    host: HOST,
    key,
    keyLocation,
    urlList,
  };

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  console.log(`IndexNow ${res.status} ${res.statusText}`);
  console.log(`Submitted ${urlList.length} URL(s) with keyLocation ${keyLocation}`);
  if (text) console.log(text);
  if (!res.ok) process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
