/** Kinds of text in a code editor. Each one has its own colour. */
const COMMENT = 1;
const STRING = 2;
const WORD = 3;
const NUMBER = 4;

const TOKENS =
  /(\/\/.*|\/\*\*?.*|^\s*\*.*)|("[^"]*"|`[^`]*`?)|\b(import|from|export|const|let|function|return|if|else|for|of|in|new|type|while|true|false)\b|\b(\d[\d.e_]*)\b/g;

export type CodeLine = { text: string; kinds: Uint8Array };

/** Splits source code into lines and marks the kind of each letter. */
export function readCode(source: string): CodeLine[] {
  return source.split("\n").map((raw) => {
    const text = raw.replace(/[^\x20-\x7e]/g, " ");
    const kinds = new Uint8Array(text.length);
    for (const match of text.matchAll(TOKENS)) {
      const kind = match[1] ? COMMENT : match[2] ? STRING : match[3] ? WORD : NUMBER;
      kinds.fill(kind, match.index, match.index + match[0].length);
    }
    return { text, kinds };
  });
}
