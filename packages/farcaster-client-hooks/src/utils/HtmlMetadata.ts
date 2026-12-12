type HtmlMetadataInit = {
  titleTag?: string;
  faviconUrlString?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrlString?: string;
  ogPublishDateString?: string;
  articlePublishDateString?: string;
  ogModifiedDateString?: string;
  articleModifiedDateString?: string;
};

const HTML_ENTITY_REGEX = /&(#x?[0-9a-f]+|[a-z]+);?/gi;

const HTML_ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

const decodeHtmlEntities = (value: string): string => {
  return value.replace(
    HTML_ENTITY_REGEX,
    (_, entity: string): string => decodeHtmlEntity(entity) ?? `&${entity};`,
  );
};

const decodeHtmlEntity = (entity: string): string | undefined => {
  const lower = entity.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(HTML_ENTITY_MAP, lower)) {
    return HTML_ENTITY_MAP[lower];
  }

  if (lower.startsWith('#x')) {
    const hex = lower.slice(2);
    const codePoint = Number.parseInt(hex, 16);
    if (codePoint >= 0 && codePoint <= 0x10ffff) {
      return String.fromCodePoint(codePoint);
    }
  } else if (lower.startsWith('#')) {
    const decimal = lower.slice(1);
    const codePoint = Number.parseInt(decimal, 10);
    if (codePoint >= 0 && codePoint <= 0x10ffff) {
      return String.fromCodePoint(codePoint);
    }
  }

  return undefined;
};

class HtmlMetadata {
  titleTag?: string;
  faviconUrlString?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrlString?: string;
  ogPublishDateString?: string;
  articlePublishDateString?: string;
  ogModifiedDateString?: string;
  articleModifiedDateString?: string;

  constructor(init: HtmlMetadataInit = {}) {
    this.titleTag = init.titleTag;
    this.faviconUrlString = init.faviconUrlString;
    this.description = init.description;
    this.ogTitle = init.ogTitle;
    this.ogDescription = init.ogDescription;
    this.ogImageUrlString = init.ogImageUrlString;
    this.ogPublishDateString = init.ogPublishDateString;
    this.articlePublishDateString = init.articlePublishDateString;
    this.ogModifiedDateString = init.ogModifiedDateString;
    this.articleModifiedDateString = init.articleModifiedDateString;
  }

  static construct(rawHtml: string): HtmlMetadata {
    const { titleTag, faviconUrlString, description, metaProperties } =
      parseTags(rawHtml);
    return new HtmlMetadata({
      titleTag,
      faviconUrlString,
      description,
      ogTitle: metaProperties.get('og:title'),
      ogDescription: metaProperties.get('og:description'),
      ogImageUrlString:
        metaProperties.get('og:image') ?? metaProperties.get('og:image:url'),
      ogPublishDateString: metaProperties.get('og:published_time'),
      articlePublishDateString: metaProperties.get('article:published_time'),
      ogModifiedDateString: metaProperties.get('og:modified_time'),
      articleModifiedDateString: metaProperties.get('article:modified_time'),
    });
  }
}

// Keep each match inside one tag. A new '<' ends a malformed tag rather
// than making every earlier opening tag rescan the rest of the document.
const parseTags = (rawHtml: string) => {
  const tags = /<\s*(\/?title|link|meta)\b((?:[^<>"']|"[^"<]*"|'[^'<]*')*)>/gi;
  const metaProperties = new Map<string, string>();
  let titleStart: number | undefined;
  let titleTag: string | undefined;
  let faviconUrlString: string | undefined;
  let description: string | undefined;

  for (const match of rawHtml.matchAll(tags)) {
    const tag = match[1].toLowerCase();
    if (tag === 'title') {
      titleStart ??= match.index + match[0].length;
      continue;
    }
    if (tag === '/title') {
      if (titleStart !== undefined && titleTag === undefined) {
        titleTag = decodeHtmlEntities(
          rawHtml.slice(titleStart, match.index),
        ).trim();
      }
      continue;
    }

    const attrs = new Map<string, string>();
    const attributes =
      /\s([^\s="'<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|[^\s"']+)/g;
    for (const attr of match[2].matchAll(attributes)) {
      const name = attr[1].toLowerCase();
      const value = attr[2] ?? attr[3];
      if (value !== undefined && !attrs.has(name)) {
        attrs.set(name, decodeHtmlEntities(value).trim());
      }
    }
    if (tag === 'link') {
      if (/^(?:shortcut\s+)?icon$/i.test(attrs.get('rel') ?? '')) {
        faviconUrlString ??= attrs.get('href');
      }
      continue;
    }

    const content = attrs.get('content');
    if (content === undefined) {
      continue;
    }
    if (attrs.get('name')?.toLowerCase().startsWith('description')) {
      description ??= content;
    }
    const property = attrs.get('property');
    if (property && !metaProperties.has(property)) {
      metaProperties.set(property, content);
    }
  }
  return { titleTag, faviconUrlString, description, metaProperties };
};

export { decodeHtmlEntities, HtmlMetadata, type HtmlMetadataInit };
