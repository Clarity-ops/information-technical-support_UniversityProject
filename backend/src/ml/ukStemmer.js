import natural from 'natural';

export const buildReplacer =
  (pattern) =>
  (replacement = '') =>
  (str) =>
    str.replace(pattern, replacement);

export const executeStep1 = (rv) => {
  const withoutPerfective = buildReplacer(
    /((ив|ивши|ившись|ыв|ывши|ывшись(в|вши|вшись)))$/,
  )()(rv);
  if (withoutPerfective !== rv) return withoutPerfective;

  const withoutReflexive = buildReplacer(/(с[яьи])$/)()(rv);
  const withoutAdjective = buildReplacer(
    /(ими|ій|ий|а|е|ова|ове|ів|є|їй|єє|еє|я|ім|ем|им|ім|их|іх|ою|йми|іми|у|ю|ого|ому|ої)$/,
  )()(withoutReflexive);

  if (withoutAdjective !== withoutReflexive) {
    return buildReplacer(/(ий|ого|ому|им|ім|а|ій|у|ою|ій|і|их|йми|их)$/)()(
      withoutAdjective,
    );
  }

  const withoutVerb = buildReplacer(
    /(сь|ся|ив|ать|ять|у|ю|ав|али|учи|ячи|вши|ши|е|ме|ати|яти|є)$/,
  )()(withoutReflexive);
  if (withoutVerb !== withoutReflexive) return withoutVerb;

  return buildReplacer(
    /(а|ев|ов|е|ями|ами|еи|и|ей|ой|ий|й|иям|ям|ием|ем|ам|ом|о|у|ах|иях|ях|ы|ь|ию|ью|ю|ия|ья|я|і|ові|ї|ею|єю|ою|є|еві|ем|єм|ів|їв|'ю)$/,
  )()(withoutReflexive);
};

export const executeStep2 = buildReplacer(/и$/)();

export const executeStep3 = (rv) =>
  /[^аеиоуюяіїє][аеиоуюяіїє]+[^аеиоуюяіїє]+[аеиоуюяіїє].*сть?$/.test(rv)
    ? buildReplacer(/ость?$/)()(rv)
    : rv;

export const executeStep4 = (rv) => {
  const withoutSoftSign = buildReplacer(/ь$/)()(rv);
  if (withoutSoftSign !== rv) return withoutSoftSign;
  return buildReplacer(/нн$/)('н')(buildReplacer(/ейше?/)()(rv));
};

export const processPipeline =
  (...steps) =>
  (initialValue) =>
    steps.reduce((acc, step) => step(acc), initialValue);

export const ukStemmerCore = (word) => {
  if (!word || !word.length) return word;
  const match = word.toLowerCase().match(/^(.*?[аеиоуюяіїє])(.*)$/);
  if (!match) return word;

  const [, start, rv] = match;
  if (!rv) return word;

  return (
    start +
    processPipeline(executeStep1, executeStep2, executeStep3, executeStep4)(rv)
  );
};

export const createUkStemmer = (tokenizer) => (stemFn) => ({
  stem: stemFn,
  tokenizeAndStem: (text) => tokenizer.tokenize(text).map(stemFn),
});

export const ukStemmer = createUkStemmer(new natural.WordTokenizer())(
  ukStemmerCore,
);
