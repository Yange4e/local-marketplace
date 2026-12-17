import fs from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '../src/db';

const root = path.resolve(process.cwd(), 'uploads');
const headers = { 'User-Agent': 'LocalMarket/1.0 (https://example.org; local development)' };
const terms: Array<[RegExp, string]> = [
  [/Смартфон/i, 'smartphone mobile phone', /smartphone|mobile|cell phone|iphone|android|phone/i], [/Ноутбук/i, 'laptop computer notebook', /laptop|notebook|thinkpad|computer/i],
  [/Велосипед/i, 'bicycle bike', /bicycle|bike|cycling/i], [/Кресло/i, 'armchair chair furniture', /chair|armchair|sofa|seat/i],
  [/Наушники/i, 'headphones earbuds', /headphone|earphone|headset|earbud/i], [/Фотоаппарат/i, 'digital camera photography', /camera|photograph|lens|dslr/i],
  [/Часы/i, 'wristwatch watch', /watch|wristwatch|timepiece/i], [/Планшет/i, 'tablet computer', /tablet|ipad/i],
];

async function getJson<T>(url: URL): Promise<T> {
  let error = 'request failed';
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const response = await fetch(url, { headers });
      const data = await response.json() as T & { error?: { code?: string } };
      if (response.ok && !data.error) return data;
      error = data.error?.code ?? `HTTP ${response.status}`;
    } catch (cause) { error = String(cause); }
    await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
  }
  throw new Error(`Wikimedia API unavailable: ${error}`);
}

async function main() {
  await fs.mkdir(root, { recursive: true });
  const listings = await prisma.listing.findMany({ include: { images: true }, orderBy: { createdAt: 'asc' } });
  const used = new Set<number>();
  const offsets = new Map<string, number>();
  const credits: Array<{ listing: string; file: string; source: string }> = [];
  for (const [index, listing] of listings.entries()) {
    const currentFile = listing.images[0]?.filename ?? '';
    const unsuitable = [18].includes(index);
    if (currentFile.startsWith(`listing-${listing.id}-`) && !unsuitable) {
      credits.push({ listing: listing.title, file: listing.images[0].filename, source: 'Wikimedia Commons' });
      continue;
    }
    const product = terms.find(([pattern]) => pattern.test(listing.title));
    const term = product?.[1] ?? 'product';
    const relevant = product?.[2] ?? /./;
    const search = new URL('https://commons.wikimedia.org/w/api.php');
    const offset = offsets.get(term) ?? (unsuitable ? 24 : 12);
    offsets.set(term, offset + 4);
    search.search = new URLSearchParams({ action: 'query', list: 'search', srsearch: term.split(' ')[0], srnamespace: '6', srlimit: '4', sroffset: String(offset), format: 'json' }).toString();
    const data = await getJson<{ query?: { search?: Array<{ pageid: number; title: string }> } }>(search);
    const pages = (data.query?.search ?? []).filter((page) => !used.has(page.pageid) && relevant.test(page.title) && !/diagram|evolution|broken|christmas|service|mona lisa|portrait|detergent|eco wash/i.test(page.title));
    if (pages.length === 0) throw new Error(`No unique Wikimedia result for ${listing.title}`);
    const details = new URL('https://commons.wikimedia.org/w/api.php');
    details.search = new URLSearchParams({ action: 'query', pageids: pages.map((page) => page.pageid).join('|'), prop: 'imageinfo', iiprop: 'url', iiurlwidth: '900', format: 'json' }).toString();
    const detailJson = await getJson<{ query?: { pages?: Record<string, { pageid: number; title: string; imageinfo?: Array<{ thumburl?: string; descriptionurl?: string }> }> } }>(details);
    const page = Object.values(detailJson.query?.pages ?? {}).find((candidate) => !used.has(candidate.pageid) && candidate.imageinfo?.[0]?.thumburl);
    const image = page?.imageinfo?.[0];
    if (!page || !image?.thumburl) throw new Error(`No unique image for ${listing.title}`);
    used.add(page.pageid);
    const download = await fetch(image.thumburl, { headers });
    if (!download.ok) throw new Error(`Image download failed (${download.status})`);
    const bytes = Buffer.from(await download.arrayBuffer());
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (bytes.length < 5000 || (!jpeg && !png)) throw new Error(`Invalid image data for ${listing.title}`);
    const filename = `listing-${listing.id}-${Date.now()}.${jpeg ? 'jpg' : 'png'}`;
    await fs.writeFile(path.join(root, filename), bytes);
    if (listing.images.length) await prisma.listingImage.updateMany({ where: { listingId: listing.id }, data: { filename, position: 0 } });
    else await prisma.listingImage.create({ data: { listingId: listing.id, filename, position: 0 } });
    const angle = Math.random() * Math.PI * 2;
    const distanceKm = index < 16 ? 0.3 + Math.random() * 7.7 : 15 + Math.random() * 35;
    await prisma.listing.update({ where: { id: listing.id }, data: {
      city: 'Орал', latitude: 51.2333 + (distanceKm / 111.32) * Math.cos(angle),
      longitude: 51.3667 + (distanceKm / (111.32 * Math.cos(51.2333 * Math.PI / 180))) * Math.sin(angle),
    } });
    credits.push({ listing: listing.title, file: filename, source: image.descriptionurl ?? page.title });
    console.log(`${listing.title}: ${page.title}`);
  }
  await fs.writeFile(path.join(root, 'attributions.json'), JSON.stringify(credits, null, 2));
}
main().finally(() => prisma.$disconnect());
