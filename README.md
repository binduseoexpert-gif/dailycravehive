This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## IndexNow

After you publish or update pages on the live site, ping IndexNow so Bing and other IndexNow engines can recrawl faster. Google does not use IndexNow.

1. Confirm the key file is live at `https://www.dailycravehive.com/36f55a51eb776c094a33ec3ba6305194.txt`. The file contains only the key.
2. From the project root, submit every sitemap URL:

```bash
npm run indexnow
```

3. To submit only the pages you just changed:

```bash
npm run indexnow -- /editorial-policy /author/alma-martin /mym-review
```

The script reads the key from `/public`, sets `keyLocation` to the matching `https://www.dailycravehive.com/<key>.txt` URL, and POSTs to `https://api.indexnow.org/indexnow`. Run it only after the updated URLs return 200 on the live host.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
