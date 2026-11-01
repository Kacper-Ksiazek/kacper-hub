import { isHubIconName } from '../icons/names';

const CATALOG = [
  'Callout',
  'Compare',
  'Side',
  'Steps',
  'Step',
  'Tabs',
  'Tab',
  'Reveal',
  'Figure',
  'Pair',
  'Sample',
] as const;
type BlockName = (typeof CATALOG)[number];

const BLOCKS = new Set<string>(CATALOG);

const REQUIRED_PARENT: Partial<Record<BlockName, BlockName>> = {
  Side: 'Compare',
  Step: 'Steps',
  Tab: 'Tabs',
  Sample: 'Pair',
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
  Figure: ['caption'],
  Pair: [],
  Sample: [],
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

export const FIGURE_FILL_CLASSES = ['fig-ink', 'fig-paper', 'fig-rose', 'fig-muted', 'fig-live'] as const;
export const FIGURE_STROKE_CLASSES = [
  'fig-stroke-ink',
  'fig-stroke-paper',
  'fig-stroke-rose',
  'fig-stroke-muted',
  'fig-stroke-line',
] as const;
export const FIGURE_MOTION_CLASSES = ['fig-spring', 'fig-slide', 'fig-pulse', 'fig-pan', 'fig-tap', 'fig-hold', 'fig-fling'] as const;
export const FIGURE_CUE_CLASSES = ['fig-mark'] as const;

const FIGURE_COLOR_CLASSES = new Set<string>([...FIGURE_FILL_CLASSES, ...FIGURE_STROKE_CLASSES]);
const FIGURE_CLASSES = new Set<string>([
  ...FIGURE_COLOR_CLASSES,
  ...FIGURE_MOTION_CLASSES,
  ...FIGURE_CUE_CLASSES,
]);
const FIGURE_MOTIONS = new Set<string>(FIGURE_MOTION_CLASSES);

const SVG_TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'line', 'text']);
const SVG_SHAPES = new Set(['path', 'rect', 'circle', 'line']);

const SVG_ATTRS: Record<string, readonly string[]> = {
  svg: ['viewBox', 'role', 'aria-label', 'class'],
  g: ['transform', 'class'],
  path: ['d', 'transform', 'class', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
  rect: [
    'x',
    'y',
    'width',
    'height',
    'rx',
    'ry',
    'transform',
    'class',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
  ],
  circle: ['cx', 'cy', 'r', 'transform', 'class', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
  line: ['x1', 'y1', 'x2', 'y2', 'transform', 'class', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
  text: ['x', 'y', 'text-anchor', 'class'],
};

const SVG_REQUIRED: Record<string, readonly string[]> = {
  svg: ['viewBox', 'role', 'aria-label'],
  path: ['d'],
  rect: ['width', 'height'],
  circle: ['cx', 'cy', 'r'],
  line: ['x1', 'y1', 'x2', 'y2'],
  text: ['x', 'y'],
};

const SVG_NUMBERS = new Set([
  'x',
  'y',
  'width',
  'height',
  'rx',
  'ry',
  'cx',
  'cy',
  'r',
  'x1',
  'y1',
  'x2',
  'y2',
  'stroke-width',
]);

const FENCED_CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;
const INLINE_CODE = /`[^`\n]*`/g;
const NUMBER_VALUE = /^-?(?:\d+\.\d+|\d+)$/;
const VIEWBOX_VALUE = /^-?(?:\d+\.\d+|\d+)(?:[\s,]+-?(?:\d+\.\d+|\d+)){3}$/;
const PATH_VALUE = /^[MmLlHhVvCcSsQqTtAaZz0-9eE\s,.\-+]+$/;
const TRANSFORM_VALUE = /^(?:[A-Za-z]+\([^)]*\)\s*)+$/;

interface Frame {
  name: string;
  children: string[];
  hasBody: boolean;
  warned: boolean;
  classes?: string[];
  shapes?: number;
  text?: string;
}

/** Same fence cut as stripCodeSpans, with a marker so Sample can require one snippet. */
function maskFencedCode(markdown: string): string {
  return markdown.replace(FENCED_CODE, '\n<Fence />\n').replace(INLINE_CODE, '');
}

/**
 * Errors for content-block markup.
 * Fenced and inline code are ignored, so a TypeScript sample may contain JSX and imports.
 * A fence that stays open is still scanned.
 */
export function lintContentBlocks(filename: string, body: string): string[] {
  const prose = maskFencedCode(body);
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

    const closing = /^<\/([A-Za-z][A-Za-z0-9]*)\s*>/.exec(prose.slice(start));
    if (closing) {
      const tagName = closing[1]!;
      const tracked = tagName[0] === tagName[0]!.toUpperCase() || SVG_TAGS.has(tagName);
      if (tracked) {
        closeTag(tagName);
        index = start + closing[0].length;
        continue;
      }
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
    if (top.name === 'text') {
      top.hasBody = true;
      top.text = `${top.text ?? ''}${value}`;
      return;
    }
    if (top.name === 'Figure' || top.name === 'svg' || top.name === 'g') {
      if (!top.warned) {
        top.warned = true;
        const noun = top.name === 'Figure' ? '<svg>' : 'a shape';
        errors.push(`${filename}: <${top.name}> can only contain ${noun}`);
      }
      return;
    }
    if (top.name === 'Sample') {
      top.hasBody = true;
      top.text = `${top.text ?? ''}${value}`;
      return;
    }
    top.hasBody = true;
    if (top.name === 'Pair' && !top.warned) {
      top.warned = true;
      errors.push(`${filename}: <Pair> can only contain <Figure> and <Sample>`);
    }
    const child = CHILD[top.name as BlockName];
    if (child && !top.warned) {
      top.warned = true;
      errors.push(`${filename}: <${top.name}> can only contain <${child}>`);
    }
  }

  function openTag(name: string, raw: string) {
    const selfClosing = /\/\s*>$/.test(raw);
    if (name === 'Fence') {
      const parent = stack.at(-1);
      if (parent?.name === 'Sample') {
        parent.children.push('Fence');
        parent.hasBody = true;
      }
      return;
    }
    flagLayoutAttrs(raw, isSvgContext(name));
    if (name[0] === name[0]!.toLowerCase()) {
      if (BANNED_HTML.has(name)) errors.push(`${filename}: <${name}> is not allowed in content`);
      else if (SVG_TAGS.has(name)) openSvgTag(name, raw, selfClosing);
      else if (stack.some((frame) => frame.name === 'Figure')) {
        errors.push(`${filename}: <${name}> is not allowed inside <Figure>`);
      }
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
    if (frame.name === 'svg' && !frame.shapes) errors.push(`${filename}: <svg> needs a shape`);
    if (frame.name === 'text') {
      if (frame.children.length > 0) errors.push(`${filename}: <text> can only contain a label`);
      const label = (frame.text ?? '').trim().replace(/\s+/g, ' ');
      if (!/^[A-Za-z0-9]+(?: [A-Za-z0-9]+){0,3}$/.test(label) || label.length > 16) {
        errors.push(`${filename}: <text> label must be at most 16 letters, digits, or spaces`);
      }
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
    if (name === 'Figure') {
      const onlySvg = frame.children.length === 1 && frame.children[0] === 'svg';
      if (!onlySvg) errors.push(`${filename}: <Figure> needs one <svg>`);
      return;
    }
    if (name === 'Pair') {
      const [first, second, ...rest] = frame.children;

      if (rest.length > 0 || first !== 'Figure' || second !== 'Sample') {
        errors.push(`${filename}: <Pair> needs one <Figure> then one <Sample>`);
      }
      return;
    }
    if (name === 'Sample') {
      const fences = frame.children.filter((item) => item === 'Fence').length;

      if (frame.children.some((item) => item !== 'Fence')) {
        errors.push(`${filename}: <Sample> can only contain a snippet`);
      }

      if (fences !== 1) errors.push(`${filename}: <Sample> needs one fenced snippet`);

      const paragraphs = (frame.text ?? '')
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean);

      if (paragraphs.length > 1) errors.push(`${filename}: <Sample> can contain one sentence`);
      return;
    }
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

  function flagLayoutAttrs(raw: string, allowFigureClass = false) {
    const setsClass = /\s(?:class|className)\s*=/.test(raw);
    const setsStyle = /\sstyle\s*=/.test(raw);
    const setsClient = /\sclient:[A-Za-z]/.test(raw);
    const className = /\sclassName\s*=/.test(raw);
    if (setsStyle || setsClient || className || (setsClass && !allowFigureClass)) {
      errors.push(`${filename}: content files cannot set class, style, or client:`);
    }
  }

  function isSvgContext(name: string): boolean {
    if (!SVG_TAGS.has(name)) return false;
    const parent = stack.at(-1);
    return parent?.name === 'Figure' || parent?.name === 'svg' || parent?.name === 'g';
  }

  function openSvgTag(name: string, raw: string, selfClosing: boolean) {
    const parent = stack.at(-1);

    if (name === 'svg' && parent?.name !== 'Figure') {
      errors.push(`${filename}: <svg> belongs inside <Figure>`);
    }
    if (name !== 'svg' && parent?.name !== 'svg' && parent?.name !== 'g') {
      errors.push(`${filename}: <${name}> belongs inside <svg>`);
    }
    if (parent?.name === 'text') errors.push(`${filename}: <text> can only contain a label`);

    const inner = raw.slice(name.length + 1, selfClosing ? raw.lastIndexOf('/') : raw.length - 1);
    const attrs = parseAttrs(name, inner);
    const classes = attrs ? svgClasses(name, attrs) : [];

    if (attrs) checkSvgAttrs(name, attrs);
    if (SVG_SHAPES.has(name)) noteShape(name, classes);
    if (name === 'text') noteTextColor(name, classes);

    if (selfClosing) {
      if (name === 'svg') errors.push(`${filename}: <svg> needs a shape`);
      if (name === 'text') errors.push(`${filename}: <text> label must be at most 16 letters, digits, or spaces`);
      if (parent) parent.children.push(name);
      return;
    }

    stack.push({ name, children: [], hasBody: false, warned: false, classes, shapes: 0 });
  }

  function noteShape(name: string, classes: string[]) {
    const colored = classes.some((token) => FIGURE_COLOR_CLASSES.has(token));
    const inherited = stack.some((frame) => frame.classes?.some((token) => FIGURE_COLOR_CLASSES.has(token)));

    if (!colored && !inherited) errors.push(`${filename}: <${name}> needs a color class`);

    const svg = [...stack].reverse().find((frame) => frame.name === 'svg');
    if (svg) svg.shapes = (svg.shapes ?? 0) + 1;
  }

  function noteTextColor(name: string, classes: string[]) {
    const colored = classes.some((token) => FIGURE_COLOR_CLASSES.has(token));
    const inherited = stack.some((frame) => frame.classes?.some((token) => FIGURE_COLOR_CLASSES.has(token)));
    if (!colored && !inherited) errors.push(`${filename}: <${name}> needs a color class`);
  }

  function svgClasses(name: string, attrs: Record<string, string>): string[] {
    if (!('class' in attrs)) return [];
    const tokens = attrs.class.split(/\s+/).filter(Boolean);
    const seen = new Set<string>();

    for (const token of tokens) {
      if (!FIGURE_CLASSES.has(token)) {
        errors.push(`${filename}: <${name}> class "${token}" is not a figure class`);
      }
      if (seen.has(token)) errors.push(`${filename}: <${name}> sets class ${token} twice`);
      seen.add(token);
    }

    const motions = tokens.filter((token) => FIGURE_MOTIONS.has(token));
    if (motions.length > 1) errors.push(`${filename}: <${name}> can set only one motion class`);
    return tokens;
  }

  function checkSvgAttrs(name: string, attrs: Record<string, string>) {
    for (const key of Object.keys(attrs)) {
      if (isLayoutAttr(key)) continue;
      if (key === 'fill' || key === 'stroke') {
        errors.push(`${filename}: <${name}> cannot set ${key}. Use a figure color class`);
        continue;
      }
      if (/^on/i.test(key)) {
        errors.push(`${filename}: <${name}> cannot set an event handler`);
        continue;
      }
      if (!SVG_ATTRS[name]?.includes(key)) errors.push(`${filename}: <${name}> cannot set ${key}`);
    }

    for (const key of SVG_REQUIRED[name] ?? []) {
      if (!attrs[key]?.trim()) errors.push(`${filename}: <${name}> needs ${key}`);
    }

    if (name === 'svg' && attrs.viewBox && !VIEWBOX_VALUE.test(attrs.viewBox.trim())) {
      errors.push(`${filename}: <svg> viewBox must be four numbers`);
    }
    if (name === 'svg' && attrs.role && attrs.role !== 'img') {
      errors.push(`${filename}: <svg> role must be img`);
    }
    if (name === 'path' && attrs.d && !PATH_VALUE.test(attrs.d.trim())) {
      errors.push(`${filename}: <path> d must be path data`);
    }
    if (
      attrs.transform &&
      (/url\s*\(/i.test(attrs.transform) || !TRANSFORM_VALUE.test(attrs.transform.trim()))
    ) {
      errors.push(`${filename}: <${name}> transform must be a transform list`);
    }
    if (attrs['stroke-linecap'] && !['butt', 'round', 'square'].includes(attrs['stroke-linecap'])) {
      errors.push(`${filename}: <${name}> stroke-linecap must be butt, round, or square`);
    }
    if (attrs['stroke-linejoin'] && !['miter', 'round', 'bevel'].includes(attrs['stroke-linejoin'])) {
      errors.push(`${filename}: <${name}> stroke-linejoin must be miter, round, or bevel`);
    }
    if (attrs['text-anchor'] && !['start', 'middle', 'end'].includes(attrs['text-anchor'])) {
      errors.push(`${filename}: <${name}> text-anchor must be start, middle, or end`);
    }

    for (const key of SVG_NUMBERS) {
      if (attrs[key] !== undefined && !NUMBER_VALUE.test(attrs[key].trim())) {
        errors.push(`${filename}: <${name}> ${key} must be a number`);
      }
    }
  }

  function parseAttrs(block: string, raw: string): Record<string, string> | null {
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
