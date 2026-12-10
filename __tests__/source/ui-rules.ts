/**
 * Ekran kurallarını kaynak koddan okur (anayasa V ve VII, DESIGN.md):
 *
 * - `lucide`: hazır ikon kütüphanesi kullanılmaz.
 * - `text`: JSX içinde harf içeren düz metin yazılmaz; metin `src/i18n/tr.ts`'ten gelir.
 * - `prop`: kullanıcıya görünen prop'lara (title, label, …) harfli sabit metin verilmez.
 * - `pressable`: `Pressable`/`Touchable*` yalnızca `src/ui/` içinde (48 dp kuralı).
 * - `casing`: `textTransform: 'uppercase'` yok; etiketler cümle düzeninde (spec 006).
 */
import {readdirSync, readFileSync, statSync} from 'fs';
import {join, relative} from 'path';
import ts from 'typescript';

export type Rule = 'lucide' | 'text' | 'prop' | 'pressable' | 'casing';

export interface Violation {
  file: string;
  rule: Rule;
  line: number;
  snippet: string;
}

const ROOT = join(__dirname, '../..');
const TEXT_PROPS = new Set([
  'title',
  'message',
  'label',
  'placeholder',
  'accessibilityLabel',
  'accessibilityHint',
  'buttonText',
  'body',
]);
const PRESSABLES = new Set(['Pressable', 'TouchableOpacity', 'TouchableHighlight']);
const HAS_LETTER = /\p{L}/u;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return sources(path);
    }
    return path.endsWith('.tsx') ? [path] : [];
  });
}

export function scan(): Violation[] {
  const files = [...sources(join(ROOT, 'src')), join(ROOT, 'App.tsx')];
  const out: Violation[] = [];

  for (const path of files) {
    const file = relative(ROOT, path);
    const text = readFileSync(path, 'utf8');
    const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const add = (rule: Rule, node: ts.Node, snippet: string) =>
      out.push({
        file,
        rule,
        line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        snippet: snippet.trim().slice(0, 60),
      });

    const visit = (node: ts.Node) => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const from = node.moduleSpecifier.text;
        if (from.startsWith('lucide')) {
          add('lucide', node, from);
        }
        const named = node.importClause?.namedBindings;
        if (
          from === 'react-native' &&
          !file.startsWith('src/ui/') &&
          named &&
          ts.isNamedImports(named)
        ) {
          for (const el of named.elements) {
            if (PRESSABLES.has(el.name.text)) {
              add('pressable', el, el.name.text);
            }
          }
        }
      }
      if (
        ts.isPropertyAssignment(node) &&
        node.name.getText(sf) === 'textTransform' &&
        ts.isStringLiteral(node.initializer) &&
        node.initializer.text === 'uppercase'
      ) {
        add('casing', node, node.getText(sf));
      }
      if (ts.isJsxText(node) && HAS_LETTER.test(node.text)) {
        add('text', node, node.text);
      }
      if (
        ts.isJsxAttribute(node) &&
        TEXT_PROPS.has(node.name.getText(sf)) &&
        node.initializer
      ) {
        const init = node.initializer;
        const literal = ts.isStringLiteral(init)
          ? init
          : ts.isJsxExpression(init) &&
            init.expression &&
            (ts.isStringLiteral(init.expression) ||
              ts.isNoSubstitutionTemplateLiteral(init.expression))
          ? init.expression
          : null;
        if (literal && HAS_LETTER.test(literal.text)) {
          add('prop', node, node.getText(sf));
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return out;
}
