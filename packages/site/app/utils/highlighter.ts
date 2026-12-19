import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import vue from 'shiki/langs/vue.mjs';
import theme from 'shiki/themes/github-dark.mjs';

export const highlighter = createHighlighterCoreSync({
  langs: [vue],
  themes: [theme],
  engine: createJavaScriptRegexEngine(),
});
