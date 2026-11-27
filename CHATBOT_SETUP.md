# Portfolio Chatbot Setup

## API key security

The OpenRouter API key is sent in the browser bundle. It is public, not secret, and must be stored and restricted appropriately.

1. Create an API key at `https://openrouter.ai/keys`.
2. Choose the least-costly key permissions available for chat completions.
3. If OpenRouter provides allowed-origin restrictions for the key, add:
   - `https://prateekio.vercel.app/*`
   - `http://localhost:4000/*` for local development
4. Set an OpenRouter spending limit if one is available.
5. Never commit the real key.

Copy `.env.example` to `.env.local` for local development:

```bat
copy .env.example .env.local
```

Set the real key in `.env.local`:

```text
OPENROUTER_API_KEY=your-browser-key
OPENROUTER_MODEL=openrouter/free
```

Restart webpack after changing `.env.local`:

```bat
npm.cmd start
```

`OPENROUTER_MODEL` is configurable. `openrouter/free` is the default zero-charge routing option, but availability and eligible upstream models can change.

## Public portfolio sources

`npm start` and `npm run build` run `scripts/ingest-public-sources.cjs`. It discovers HTTPS links in the portfolio source files, generates `public/data/source-registry.json`, and indexes retrievable content in `public/data/external-knowledge.json`.

- Medium profile feeds are derived from the discovered profile link. The RSS feed includes full article bodies, headings and code snippets.
- Discovered GitHub profiles and linked repositories are read through GitHub's unauthenticated public API. The index includes repository metadata, languages and, for linked non-fork repositories, README and package manifest details.
- Other public pages are fetched only after checking their `robots.txt`. Redirect targets are checked as well. LinkedIn pages and other blocked/unavailable sources are recorded without bypassing restrictions.
- The generated files are build outputs and are intentionally gitignored. The pipeline does not run as a server and adds no runtime dependency.
- If an article body is not available, its evidence marks that limitation so the chatbot must not infer the article's content from metadata.

## Vercel deployment

1. Import the repository in Vercel.
2. Set build command to `npm run build`.
3. Set output directory to `dist`.
4. Add `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` as build-time environment variables.
5. Redeploy after changing environment variables.

## Known limitations

- Direct browser OpenRouter calls expose the key in compiled JavaScript and network requests.
- Origin controls and usage limits reduce misuse but do not make a browser key secret.
- Free-model availability and provider routing can change.
- No web-search or function-calling plugins are enabled.
- External sources are refreshed at start/build time; the browser does not scrape arbitrary sites directly.
- GitHub profile discovery indexes repository metadata, but README/package detail is limited to repositories linked directly from portfolio source.
- GitHub API rate limits and public-site robots/access controls may prevent some source retrieval; check the generated source registry for status.
- LinkedIn's robots restrictions prevent automated profile/post ingestion.
- Retrieval is lexical and may miss paraphrases or ambiguous questions.
- Model answers are grounded by the supplied profile/article context but are not independently fact-checked after generation.
