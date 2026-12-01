# Built-in translations

The lab ships these languages so they work offline: Spanish (Spain, `es-ES`),
Spanish (Latin America, `es-MX`, also used for `es-419` and other regions),
Hindi (`hi-IN`), Marathi (`mr-IN`), and Turkish (`tr-TR`). The host picks one
with the `locale` prop; any other language shows English.

- `<locale>.json`: Code.org's human translations of the original Fish lab,
  copied by `yarn import:translations --source <apps/i18n/fish folder>`. Only
  messages whose English still matches this lab are copied. Do not edit by
  hand; fix upstream and re-run the import.
- `drafts/<locale>.json`: drafts of the messages this lab added (screen reader
  text, fish descriptions, offline and progress notices). **They have not been
  reviewed by native speakers yet.** Review them, then move them into the
  translation pipeline.

Notes for reviewers:

- Fish descriptions use a "body shape: round, body color: yellow" list form so
  colors and shapes never need to agree with a noun's gender.
- Button names inside sentences ("Entrenar Más", "आणखी शिकवा", "Daha Fazla
  Eğitin") must match the official button labels.
- The official Hindi "Not {word}" label reads "{word} को नहीं", which sounds
  odd on the training button ("मछली को नहीं"); worth raising upstream.
