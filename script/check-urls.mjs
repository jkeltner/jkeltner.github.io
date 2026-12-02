#!/usr/bin/env node
// Migration safety check: run after `npm run build`.
// 1. Every post URL on the live site's archive page exists in dist/.
// 2. The pages, images and feeds the live site serves exist in dist/.
// 3. Feed entry <id>s and links match the live feed (Buttondown keys on them).
import fs from "node:fs";

const LIVE = "https://jeffkeltner.com";
const exists = (p) => fs.existsSync(`dist${p.endsWith("/") ? p + "index.html" : p}`);
let failures = 0;
const fail = (m) => { failures++; console.log("  MISSING " + m); };

const archive = await (await fetch(`${LIVE}/archive/`)).text();
const postUrls = [...new Set([...archive.matchAll(/href="(\/\d{4}\/\d{2}\/\d{2}\/[^"]+\.html)"/g)].map((m) => m[1]))];
console.log(`Live archive lists ${postUrls.length} posts`);
postUrls.filter((u) => !exists(u)).forEach(fail);

const fixed = ["/", "/about/", "/archive/", "/search/", "/feed.xml", "/search.json", "/404.html", "/CNAME",
  "/assets/images/headshot.jpg", "/assets/images/favicon-32.png", "/assets/images/apple-touch-icon.png",
  "/assets/images/enola-gay-b29.jpg", "/assets/images/ai-car-bus-road-framework.png"];
fixed.filter((u) => !exists(u)).forEach(fail);

const ids = (xml) => [...xml.matchAll(/<entry>.*?<link href="([^"]+)".*?<id>([^<]+)<\/id>/gs)].map((m) => `${m[2]}  ${m[1]}`);
const liveFeed = ids(await (await fetch(`${LIVE}/feed.xml`)).text());
const newFeed = ids(fs.readFileSync("dist/feed.xml", "utf8"));
const missingFromNew = liveFeed.filter((x) => !newFeed.includes(x));
const addedInNew = newFeed.filter((x) => !liveFeed.includes(x));
console.log(`Feed: live ${liveFeed.length} entries, new ${newFeed.length}`);
missingFromNew.forEach((x) => fail(`feed entry (live only): ${x}`));
addedInNew.forEach((x) => console.log(`  NEW feed entry (only expected for a post not yet live): ${x}`));

console.log(failures ? `\n${failures} problem(s)` : "\nAll live URLs and feed ids are preserved.");
process.exit(failures ? 1 : 0);
