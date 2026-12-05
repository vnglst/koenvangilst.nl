import type { Root } from 'hast';
import { visit } from 'unist-util-visit';

const SYMBOLS = ['*', '†', '‡', '§', '‖', '¶'];

/** The traditional footnote symbol for a 1-based note number; past ¶ the symbols double (**, ††). */
export function footnoteSymbol(number: number) {
  const index = number - 1;
  return SYMBOLS[index % SYMBOLS.length].repeat(Math.floor(index / SYMBOLS.length) + 1);
}

/**
 * Replace the numbers of GFM footnote references with symbols (* † ‡ §). The references stay links to
 * the notes section, whose list markers use the matching CSS counter style. Run before rehypeSidenotes,
 * which copies the reference text into each sidenote.
 */
export function rehypeFootnoteSymbols() {
  return function (tree: Root) {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a' || node.properties.dataFootnoteRef === undefined) return;
      const number = Number(node.children.map((child) => (child.type === 'text' ? child.value : '')).join(''));
      if (!Number.isInteger(number) || number < 1) return;
      node.children = [{ type: 'text', value: footnoteSymbol(number) }];
      // Screen readers may skip punctuation, so the link keeps its number as its accessible name.
      node.properties.ariaLabel = `Note ${number}`;
    });
  };
}
