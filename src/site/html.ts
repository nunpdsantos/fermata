/**
 * HTML for the search pages: escaping, the lesson text's one markup, and the
 * JSON-LD data block. Pure, no DOM.
 */
import { findQuotedQueries } from '../utils/theoryQuery';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text or an attribute value, escaped (& < > " '). */
export function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/**
 * A concept's explanation, as the app renders it (ModuleView: the string as
 * the text of one paragraph, React escaping it). No markup of its own.
 */
export function proseHtml(text: string): string {
  return esc(text);
}

/**
 * A practice task's instruction. The app's one markup in lesson text is the
 * QUOTED QUERY ("Type 'C major scale'", «Dó maior», “G7”): ModuleView's
 * `renderTaskInstruction` turns every quoted token that names something the
 * app can show (`findQuotedQueries`) into a button reading ‘query’. Here it
 * is the same words in the same quotes — the raw token (its own quote marks)
 * never reaches the page — and, since 2026-11-19, an ordinary link: a task that
 * says to tap ‘C major scale’ can be tapped on the page too, scripts on or
 * off, and opens the app on that task with the same words open (`href` gets
 * the phrase's place in the task, from 0; until 30 December 2026 it opened
 * the lesson's top). Whatever the verb before it ("Type", "Tap", «Carrega em»,
 * «Pulsa»). Quoted prose that is not a query ("the 'and' between beats")
 * stays as written, as in the app. Since 19 November 2026 the words in the
 * quotes are the app's too (`label`: utils/queryLabel.ts, the name of what
 * the token opens, in the page's language; English, symbols and anything
 * without a name keep the token's text).
 */
export function instructionHtml(text: string, href: (phrase: number) => string, label: (query: string) => string = (query) => query): string {
  let out = '';
  let last = 0;
  for (const [i, { index, length, query }] of findQuotedQueries(text).entries()) {
    out += esc(text.slice(last, index));
    out += `<a class="query" href="${esc(href(i))}">‘${esc(label(query))}’</a>`;
    last = index + length;
  }
  return out + esc(text.slice(last));
}

/** The raw quoted-query tokens of a task ('C major scale' with its own quotes): none may appear on a page. */
export function rawQueryTokens(text: string): string[] {
  return findQuotedQueries(text).map(({ index, length }) => text.slice(index, index + length));
}

/**
 * A JSON-LD data block. `<`, `>`, `&` and the two JavaScript line separators
 * are written as \u escapes, so no text in it can close the element or be
 * read as markup; JSON.parse reads it back unchanged.
 */
export function jsonLdHtml(data: unknown): string {
  return `<script type="application/ld+json">${safeJson(data)}</script>`;
}

/** JSON that can sit inside a <script> data block: no text in it can close the element or be read as markup. */
export function safeJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
