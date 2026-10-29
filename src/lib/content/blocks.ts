import { isHubIconName } from '../icons/names';
import { stripCodeSpans } from './links';

const CATALOG = ['Callout', 'Compare', 'Side', 'Steps', 'Step', 'Tabs', 'Tab', 'Reveal'] as const;
type BlockName = (typeof CATALOG)[number];

const BLOCKS = new Set<string>(CATALOG);

const REQUIRED_PARENT: Partial<Record<BlockName, BlockName>> = {
  Side: 'Compare',
  Step: 'Steps',
  Tab: 'Tabs',
};

const ALLOWED_ATTRS: Record<BlockName, readonly string[]> = {
  Callout: ['tone', 'title'],
  Compare: [],
  Side: ['title', 'kicker', 'icon'],
  Steps: [],
  Step: ['title'],
  Tabs: [],
  Tab: ['title'],
  Reveal: ['title'],
};

const REQUIRED_ATTRS: Partial<Record<BlockName, readonly string[]>> = {
  Side: ['title'],
  Step: ['title'],
  Tab: ['title'],
  Reveal: ['title'],
};

const CHILD: Partial<Record<BlockName, BlockName>> = {
  Compare: 'Side',
  Steps: 'Step',
  Tabs: 'Tab',
};

const CHILD_COUNT: Partial<Record<BlockName, { min: number; max: number }>> = {
  Compare: { min: 2, max: 3 },
  Steps: { min: 2, max: Number.POSITIVE_INFINITY },
  Tabs: { min: 2, max: Number.POSITIVE_INFINITY },
};

const BANNED_HTML = new Set(['div', 'span', 'section', 'article', 'style', 'script', 'iframe']);

interface Frame {
  name: string;
  children: string[];
  hasBody: boolean;
  warned: boolean;
}

/**
 * Errors for content-block markup.
 * Fenced and inline code are ignored, so a TypeScript sample may contain JSX and imports.
 * A fence that stays open is still scanned.
 */
export function lintContentBlocks(filename: string, body: string): string[] {
  const prose = stripCodeSpans(body);
  const errors: string[] = [];
  const isMdx = filename.endsWith('.mdx');
  const stack: Frame[] = [];

  if (/^\s*import\s+[\w{*]/m.test(prose)) errors.push(`${filename}: content files cannot import`);
  if (/^\s*export\s+(default|const|function|class|type|interface|\{)/m.test(prose)) {
    errors.push(`${filename}: content files cannot export`);
  }

  let index = 0;
  while (index < prose.length) {
    const start = prose.indexOf('<', index);
    if (start < 0) {
      noteText(prose.slice(index));
      break;
    }
    noteText(prose.slice(index, start));
    if (prose.startsWith('<!--', start)) {
      const end = prose.indexOf('-->', start + 4);
      index = end < 0 ? prose.length : end + 3;
      continue;
    }

    const closing = /^<\/([A-Z][A-Za-z0-9]*)\s*>/.exec(prose.slice(start));
    if (closing) {
      closeTag(closing[1]!);
      index = start + closing[0].length;
      continue;
    }

    const opening = /^<([A-Za-z][A-Za-z0-9]*)\b/.exec(prose.slice(start));
    if (!opening) {
      index = start + 1;
      continue;
    }
    const tag = readTag(prose, start);
    if (!tag) {
      errors.push(`${filename}: <${opening[1]}> is missing a closing >`);
      break;
    }
    index = tag.end;
    openTag(opening[1]!, tag.raw);
  }

  for (const frame of stack) errors.push(`${filename}: <${frame.name}> is missing a closing tag`);
  return [...new Set(errors)];

  function noteText(value: string) {
    const top = stack.at(-1);
    if (!top || !value.trim()) return;
    top.hasBody = true;
    const child = CHILD[top.name as BlockName];
    if (child && !top.warned) {
      top.warned = true;
      errors.push(`${filename}: <${top.name}> can only contain <${child}>`);
    }
  }

  function openTag(name: string, raw: string) {
    flagLayoutAttrs(raw);
    const selfClosing = /\/\s*>$/.test(raw);
    if (name[0] === name[0]!.toLowerCase()) {
      if (BANNED_HTML.has(name)) errors.push(`${filename}: <${name}> is not allowed in content`);
      return;
    }
    if (!BLOCKS.has(name)) {
      errors.push(`${filename}: <${name}> is not a content block`);
      if (!selfClosing) stack.push({ name, children: [], hasBody: false, warned: false });
      return;
    }

    const block = name as BlockName;
    if (!isMdx) errors.push(`${filename}: <${block}> belongs in an .mdx file`);
    const inner = raw.slice(name.length + 1, selfClosing ? raw.lastIndexOf('/') : raw.length - 1);
    const attrs = parseAttrs(block, inner);
    const parent = stack.at(-1);
    const expected = REQUIRED_PARENT[block];
    if (expected && parent?.name !== expected)
      errors.push(`${filename}: <${block}> belongs inside <${expected}>`);
    if (attrs) checkAttrs(block, attrs);
    if (selfClosing) {
      errors.push(`${filename}: <${block}> needs a body`);
      if (parent) {
        parent.children.push(block);
        parent.hasBody = true;
      }
      return;
    }
    stack.push({ name: block, children: [], hasBody: false, warned: false });
  }

  function closeTag(name: string) {
    const frame = stack.pop();
    if (!frame || frame.name !== name) {
      errors.push(`${filename}: unexpected closing </${name}>`);
      if (frame) stack.push(frame);
      return;
    }
    if (BLOCKS.has(name)) finishBlock(frame);
    const parent = stack.at(-1);
    if (parent) {
      parent.children.push(name);
      parent.hasBody = true;
    }
  }

  function finishBlock(frame: Frame) {
    const name = frame.name as BlockName;
    const child = CHILD[name];
    if (child) {
      const count = frame.children.filter((item) => item === child).length;
      if (frame.children.some((item) => item !== child)) {
        errors.push(`${filename}: <${name}> can only contain <${child}>`);
      }
      const limit = CHILD_COUNT[name]!;
      if (count < limit.min || count > limit.max) {
        const range =
          limit.max === Number.POSITIVE_INFINITY ? `at least ${limit.min}` : `${limit.min} or ${limit.max}`;
        errors.push(`${filename}: <${name}> needs ${range} <${child}> blocks`);
      }
      return;
    }
    if (!frame.hasBody) errors.push(`${filename}: <${name}> needs a body`);
  }

  function checkAttrs(block: BlockName, attrs: Record<string, string>) {
    for (const key of Object.keys(attrs)) {
      if (!ALLOWED_ATTRS[block].includes(key) && !isLayoutAttr(key)) {
        errors.push(`${filename}: <${block}> cannot set ${key}`);
      }
    }
    for (const key of REQUIRED_ATTRS[block] ?? []) {
      if (!attrs[key]?.trim()) errors.push(`${filename}: <${block}> needs ${key}`);
    }
    if (
      block === 'Callout' &&
      attrs.tone &&
      attrs.tone !== 'advice' &&
      attrs.tone !== 'warning' &&
      attrs.tone !== 'fact'
    ) {
      errors.push(`${filename}: <Callout> tone must be advice, warning, or fact`);
    }
    if (block === 'Side' && attrs.icon && !isHubIconName(attrs.icon)) {
      errors.push(`${filename}: <Side> icon must be a hub icon name from Icon.astro`);
    }
  }

  function flagLayoutAttrs(raw: string) {
    if (/\s(?:class|className|style)\s*=/.test(raw) || /\sclient:[A-Za-z]/.test(raw)) {
      errors.push(`${filename}: content files cannot set class, style, or client:`);
    }
  }

  function parseAttrs(block: BlockName, raw: string): Record<string, string> | null {
    const attrs: Record<string, string> = {};
    let cursor = 0;
    while (cursor < raw.length) {
      while (cursor < raw.length && /\s/.test(raw[cursor]!)) cursor++;
      if (cursor >= raw.length) break;
      const name = /^[A-Za-z_:][A-Za-z0-9_:-]*/.exec(raw.slice(cursor));
      if (!name) {
        errors.push(`${filename}: <${block}> has a malformed attribute`);
        return null;
      }
      cursor += name[0].length;
      while (cursor < raw.length && /\s/.test(raw[cursor]!)) cursor++;
      if (raw[cursor] !== '=') {
        attrs[name[0]] = '';
        continue;
      }
      cursor++;
      while (cursor < raw.length && /\s/.test(raw[cursor]!)) cursor++;
      const quote = raw[cursor];
      if (quote !== '"' && quote !== "'") {
        errors.push(`${filename}: <${block}> ${name[0]} needs a quoted string`);
        return null;
      }
      const end = raw.indexOf(quote, cursor + 1);
      if (end < 0) {
        errors.push(`${filename}: <${block}> ${name[0]} is missing a closing quote`);
        return null;
      }
      if (name[0] in attrs) errors.push(`${filename}: <${block}> sets ${name[0]} twice`);
      attrs[name[0]] = raw.slice(cursor + 1, end);
      cursor = end + 1;
    }
    return attrs;
  }
}

function isLayoutAttr(key: string): boolean {
  return key === 'class' || key === 'className' || key === 'style' || key.startsWith('client:');
}

function readTag(source: string, start: number): { raw: string; end: number } | null {
  let quote = '';
  for (let index = start + 1; index < source.length; index++) {
    const char = source[index]!;
    if (quote) {
      if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '>') return { raw: source.slice(start, index + 1), end: index + 1 };
  }
  return null;
}
