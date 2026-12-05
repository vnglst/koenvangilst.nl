import type { Element, Root } from 'hast';
import { describe, expect, it } from 'vitest';

import { footnoteSymbol, rehypeFootnoteSymbols } from './rehype-footnote-symbols';

const ref = (number: string): Element => ({
  type: 'element',
  tagName: 'a',
  properties: { href: `#user-content-fn-${number}`, dataFootnoteRef: true },
  children: [{ type: 'text', value: number }]
});

describe('footnoteSymbol', () => {
  it('follows the traditional order and doubles after the sixth note', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(footnoteSymbol)).toEqual(['*', '†', '‡', '§', '‖', '¶', '**', '††']);
  });
});

describe('rehypeFootnoteSymbols', () => {
  it('replaces reference numbers and leaves other links alone', () => {
    const other: Element = {
      type: 'element',
      tagName: 'a',
      properties: { href: '/x' },
      children: [{ type: 'text', value: '2' }]
    };
    const tree: Root = { type: 'root', children: [ref('1'), ref('2'), ref('1'), other] };
    rehypeFootnoteSymbols()(tree);

    const texts = tree.children.map((node) => ((node as Element).children[0] as { value: string }).value);
    expect(texts).toEqual(['*', '†', '*', '2']);
    expect((tree.children[1] as Element).properties.ariaLabel).toBe('Note 2');
    expect((tree.children[3] as Element).properties.ariaLabel).toBeUndefined();
  });
});
