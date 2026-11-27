const fs = require("node:fs/promises");
const path = require("node:path");

const sourceRoots = ["src", "public"];
const ignoredSourceFiles = new Set([
  "public/data/articles.json",
  "public/data/external-knowledge.json",
  "public/data/source-registry.json",
]);
const sourceRegistryPath = path.resolve("public/data/source-registry.json");
const knowledgePath = path.resolve("public/data/external-knowledge.json");
const articlesPath = path.resolve("public/data/articles.json");
const maxGenericPages = 20;
const maxRelatedPagesPerSource = 2;
const maxPageCharacters = 5000;
const requestTimeoutMs = 12000;
const robotsCache = new Map();

const decodeEntities = (text) => text
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'");

const xmlElementText = (xml, tag) => {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = xml.match(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}>`, "i"));
  if (!match) return "";
  const cdata = match[1].match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  return decodeEntities(cdata ? cdata[1] : match[1].trim());
};

const htmlToText = (html) => {
  const withStructure = html
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, code) => `\nCode example:\n${code}\n`)
    .replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi, "\n\n$1\n")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|figure|li|blockquote|section|article)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n");
  return decodeEntities(withStructure.replace(/<[^>]+>/g, " "))
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const parseFeed = (xml) => [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
  .map(([, item]) => {
    const body = htmlToText(xmlElementText(item, "content:encoded"));
    const categories = [...item.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi)]
      .map(([, value]) => decodeEntities(value.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1").trim()));
    return {
      title: xmlElementText(item, "title"),
      url: xmlElementText(item, "link").split("?")[0],
      date: xmlElementText(item, "pubDate"),
      categories,
      body,
      bodyAvailable: body.length > 0,
    };
  })
  .filter((article) => article.title && article.url);

const readSourceFiles = async (directory) => {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await readSourceFiles(filePath));
    } else if (/\.(html|js|jsx|ts|tsx|json|md)$/i.test(entry.name)) {
      files.push(filePath);
    }
  }
  return files;
};

const discoverUrls = async () => {
  const urls = new Set();
  for (const root of sourceRoots) {
    for (const filePath of await readSourceFiles(root)) {
      const relativePath = path.relative(process.cwd(), filePath).replace(/\\/g, "/");
      if (ignoredSourceFiles.has(relativePath) || relativePath.startsWith("src/chat/")) continue;
      const content = await fs.readFile(filePath, "utf8");
      for (const match of content.matchAll(/https?:\/\/[^\s"'<>`\\)]+/g)) {
        const candidate = match[0].replace(/[.,;:!?]+$/, "").replace(/&amp;/g, "&");
        try {
          const parsed = new URL(candidate);
          if (parsed.protocol === "https:"
            && parsed.hostname !== "unpkg.com"
            && !/\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf)(?:$|\?)/i.test(parsed.pathname)) {
            parsed.hash = "";
            urls.add(parsed.href);
          }
        } catch {
          continue;
        }
      }
    }
  }
  return [...urls];
};

const sourceType = (url) => {
  const parsed = new URL(url);
  const parts = parsed.pathname.split("/").filter(Boolean);
  if (parsed.hostname === "github.com" && parts.length <= 1) return "github_profile";
  if (parsed.hostname === "github.com" && parts.length >= 2) return "github_repository";
  if (parsed.hostname.endsWith("medium.com") && parts[0]?.startsWith("@")) return "medium_profile";
  if (parsed.hostname.endsWith("medium.com")) return "medium_article";
  if (parsed.hostname.endsWith("linkedin.com")) return "linkedin_profile";
  return "professional_website";
};

const cleanText = (value) => value
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/\s+/g, " ")
  .trim();

const extractPage = (html) => {
  const title = cleanText(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const description = cleanText(
    html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i)?.[1]
    || html.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)?.[1]
    || "",
  );
  const headings = [...html.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map(([, heading]) => cleanText(heading))
    .filter(Boolean);
  const body = cleanText(html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
    || html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]
    || html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1]
    || html);
  const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .map(([, href, label]) => ({ href, label: cleanText(label) }));
  return { title, description, headings, body: body.slice(0, maxPageCharacters), links };
};

const extractPdf = async (buffer) => {
  const { getDocument } = require("pdfjs-dist/legacy/build/pdf.js");
  const document = await getDocument({
    data: new Uint8Array(buffer),
    disableWorker: true,
    useSystemFonts: true,
    verbosity: 0,
  }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => "str" in item ? item.str : "").filter(Boolean).join(" "));
  }
  await document.destroy();
  return pages.join("\n").slice(0, maxPageCharacters);
};

const getRobotsRules = async (origin) => {
  if (robotsCache.has(origin)) return robotsCache.get(origin);
  const promise = (async () => {
    try {
      const response = await fetch(new URL("/robots.txt", origin), {
        signal: AbortSignal.timeout(requestTimeoutMs),
        headers: { "User-Agent": "PortfolioKnowledgeBot/1.0" },
      });
      if (response.status === 404) return { available: true, rules: [] };
      if (!response.ok) return { available: false, rules: [] };
      const groups = [];
      let agents = [];
      let rules = [];
      for (const rawLine of (await response.text()).split(/\r?\n/)) {
        const line = rawLine.split("#", 1)[0].trim();
        const separator = line.indexOf(":");
        if (separator < 0) continue;
        const name = line.slice(0, separator).trim().toLowerCase();
        const value = line.slice(separator + 1).trim();
        if (name === "user-agent") {
          if (rules.length) {
            groups.push({ agents, rules });
            agents = [];
            rules = [];
          }
          agents.push(value.toLowerCase());
        } else if ((name === "allow" || name === "disallow") && value) {
          rules.push({ type: name, path: value });
        }
      }
      if (agents.length) groups.push({ agents, rules });
      const applicableGroups = groups.filter((group) => group.agents.includes("*"));
      return {
        available: true,
        rules: applicableGroups.flatMap((group) => group.rules),
      };
    } catch {
      return { available: false, rules: [] };
    }
  })();
  robotsCache.set(origin, promise);
  return promise;
};

const robotsAllows = async (url) => {
  const parsed = new URL(url);
  const rules = await getRobotsRules(parsed.origin);
  if (!rules.available) return { allowed: false, reason: "robots.txt could not be checked" };
  const pathAndQuery = `${parsed.pathname}${parsed.search}`;
  const matchingRules = rules.rules
    .map((rule) => ({
      ...rule,
      specificity: rule.path.replace(/[*$]/g, "").length,
      expression: new RegExp(
        `^${(rule.path.endsWith("$") ? rule.path.slice(0, -1) : rule.path)
          .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
          .replace(/\*/g, ".*")}${rule.path.endsWith("$") ? "$" : ""}`,
      ),
    }))
    .filter((rule) => rule.expression.test(pathAndQuery))
    .sort((left, right) => right.specificity - left.specificity);
  const blocked = matchingRules[0]?.type === "disallow";
  return blocked
    ? { allowed: false, reason: "disallowed by robots.txt" }
    : { allowed: true };
};

const fetchRobotsAllowedPage = async (initialUrl) => {
  let currentUrl = initialUrl;
  for (let redirect = 0; redirect <= 4; redirect += 1) {
    const permission = await robotsAllows(currentUrl);
    if (!permission.allowed) return { status: "blocked", message: permission.reason };
    const response = await fetch(currentUrl, {
      redirect: "manual",
      signal: AbortSignal.timeout(requestTimeoutMs),
      headers: { "User-Agent": "PortfolioKnowledgeBot/1.0" },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) return { status: "unavailable", message: "redirect omitted a location" };
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }
    if (!response.ok) return { status: "unavailable", message: `HTTP ${response.status}` };
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return { status: "available", finalUrl: currentUrl, json: await response.json() };
    }
    if (contentType.includes("application/pdf")) {
      const length = Number(response.headers.get("content-length") || 0);
      if (length > 10 * 1024 * 1024) return { status: "unsupported", message: "PDF exceeds the 10 MB ingestion limit" };
      return { status: "available", finalUrl: currentUrl, pdf: Buffer.from(await response.arrayBuffer()) };
    }
    if (!contentType.includes("text/html") && !contentType.includes("text/plain")) {
      return { status: "unsupported", message: `Unsupported content type: ${contentType || "unknown"}` };
    }
    return { status: "available", finalUrl: currentUrl, html: await response.text() };
  }
  return { status: "unavailable", message: "redirect limit exceeded" };
};

const githubRequest = async (url) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(requestTimeoutMs),
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "PortfolioKnowledgeBot/1.0",
    },
  });
  if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`);
  return response.json();
};

const githubContent = async (owner, repo, filePath) => {
  const result = await githubRequest(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath.split("/").map(encodeURIComponent).join("/")}`);
  if (result.type !== "file" || !result.content) return "";
  return Buffer.from(result.content, "base64").toString("utf8");
};

const keywordsFrom = (text) => [...new Set(text.toLowerCase().split(/[^a-z0-9+#]+/).filter((word) => word.length > 2))];

const chunkContent = (content, limit = 2600) => {
  const chunks = [];
  let chunk = "";
  for (const paragraph of content.split(/\n{2,}/)) {
    if (chunk && chunk.length + paragraph.length + 2 > limit) {
      chunks.push(chunk.trim());
      chunk = "";
    }
    if (paragraph.length > limit) {
      if (chunk) chunks.push(chunk.trim());
      chunk = "";
      for (let offset = 0; offset < paragraph.length; offset += limit) {
        chunks.push(paragraph.slice(offset, offset + limit).trim());
      }
    } else {
      chunk = chunk ? `${chunk}\n\n${paragraph}` : paragraph;
    }
  }
  if (chunk.trim()) chunks.push(chunk.trim());
  return chunks.filter(Boolean);
};

const mediumPostId = (url) => {
  const pathname = new URL(url).pathname;
  return pathname.match(/\/p\/([a-f0-9]+)$/i)?.[1]
    || pathname.match(/-([a-f0-9]{12})$/i)?.[1]
    || "";
};

const makeSection = (id, category, source, url, title, text, keywords = []) => ({
  id,
  category,
  source,
  url,
  title,
  text,
  keywords: [...new Set([...keywords, ...keywordsFrom(`${title} ${text}`)])],
});

const makeSourceReferenceSection = (source, index) => {
  const sourceLabel = source.title || source.type.replace(/_/g, " ");
  const topic = source.associatedTopic ? `Associated topic: ${source.associatedTopic}\n` : "";
  return makeSection(
    `source-reference-${index + 1}`,
    "external_source_reference",
    "portfolio_link",
    source.url,
    sourceLabel,
    `Portfolio link: ${source.url}\nSource type: ${source.type.replace(/_/g, " ")}\nRetrieval status: ${source.status}.\n${topic}Retrieval note: ${source.description || "Page content was not available."}\nThe URL is linked from Prateek's portfolio; unavailable page content must not be inferred.`,
    ["link", "url", source.type.replace(/_/g, " "), ...(source.associatedTopic || "").split(/\s+/)],
  );
};

const ingestSources = async () => {
  const urls = await discoverUrls();
  const sources = urls.map((url) => ({
    url,
    type: sourceType(url),
    title: "",
    description: "",
    status: "discovered",
    lastSuccessfulRetrieval: null,
    contentAvailable: false,
    associatedTopic: new URL(url).pathname.split("/").filter(Boolean).slice(-2).join(" "),
  }));
  const sections = [];
  let articles = [];

  const mediumProfiles = sources.filter((source) => source.type === "medium_profile");
  for (const source of mediumProfiles) {
    const profilePath = new URL(source.url).pathname.match(/\/@([^/]+)/)?.[1];
    if (!profilePath) continue;
    const feedUrl = `https://medium.com/feed/@${profilePath}`;
    source.title = `Medium profile @${profilePath}`;
    try {
      const permission = await robotsAllows(feedUrl);
      if (!permission.allowed) throw new Error(permission.reason);
      const response = await fetch(feedUrl, { signal: AbortSignal.timeout(requestTimeoutMs) });
      if (!response.ok) throw new Error(`Medium RSS returned HTTP ${response.status}`);
      articles = parseFeed(await response.text());
      if (!articles.length) throw new Error("Medium RSS contains no articles");
      source.status = "available";
      source.lastSuccessfulRetrieval = new Date().toISOString();
      source.contentAvailable = articles.some((article) => article.bodyAvailable);
      source.description = `Discovered ${articles.length} published articles from the public RSS feed.`;
      for (const [index, article] of articles.entries()) {
        const text = `Article title: ${article.title}\nPublication date: ${article.date}\nCategories: ${article.categories.join(", ")}\nOriginal article URL: ${article.url}\n\n${article.bodyAvailable ? article.body : "Full article body unavailable; do not infer article contents from metadata."}`;
        sections.push(makeSection(
          `medium-${index + 1}`,
          "published_article",
          "medium_rss",
          article.url,
          article.title,
          text,
          article.categories,
        ));
        sources.push({
          url: article.url,
          type: "medium_article",
          title: article.title,
          description: article.bodyAvailable ? "Full article body extracted from the public RSS feed." : "Article body unavailable; only metadata was retrieved.",
          status: article.bodyAvailable ? "available" : "body_unavailable",
          lastSuccessfulRetrieval: new Date().toISOString(),
          contentAvailable: article.bodyAvailable,
          associatedTopic: article.categories.join(" "),
        });
      }
    } catch (error) {
      source.status = "unavailable";
      source.description = error instanceof Error ? error.message : "Medium feed unavailable";
    }
  }

  const githubProfiles = sources.filter((source) => source.type === "github_profile");
  const linkedRepositories = sources.filter((source) => source.type === "github_repository");
  for (const profileSource of githubProfiles) {
    const owner = new URL(profileSource.url).pathname.split("/").filter(Boolean)[0];
    if (!owner) continue;
    profileSource.title = `GitHub profile ${owner}`;
    try {
      const [profile, repositories] = await Promise.all([
        githubRequest(`https://api.github.com/users/${encodeURIComponent(owner)}`),
        githubRequest(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=updated`),
      ]);
      profileSource.status = "available";
      profileSource.lastSuccessfulRetrieval = new Date().toISOString();
      profileSource.contentAvailable = true;
      profileSource.description = profile.bio || `Public GitHub profile with ${profile.public_repos} repositories.`;
      const linkedKeys = new Set(linkedRepositories.map((repo) => {
        const [repoOwner, repoName] = new URL(repo.url).pathname.split("/").filter(Boolean);
        return `${repoOwner}/${repoName}`.toLowerCase();
      }));

      for (const repository of repositories) {
        const repoUrl = repository.html_url;
        const repoSource = {
          url: repoUrl,
          type: "github_repository",
          title: repository.full_name,
          description: repository.description || "",
          status: "metadata_available",
          lastSuccessfulRetrieval: new Date().toISOString(),
          contentAvailable: false,
          associatedTopic: [...(repository.topics || []), repository.language].filter(Boolean).join(" "),
          fork: repository.fork,
          archived: repository.archived,
        };
        const existing = sources.find((item) => item.url.replace(/\/$/, "").toLowerCase() === repoUrl.toLowerCase());
        const repoRecord = existing || repoSource;
        if (existing) Object.assign(existing, repoSource);
        else sources.push(repoRecord);

        const metadataText = [
          `Repository: ${repository.full_name}`,
          repository.description && `Description: ${repository.description}`,
          `Original project: ${repository.fork ? "No; this repository is a fork." : "Listed under the profile owner."}`,
          `Archived: ${repository.archived ? "yes" : "no"}`,
          repository.language && `Primary language: ${repository.language}`,
          repository.topics?.length && `Topics: ${repository.topics.join(", ")}`,
        ].filter(Boolean).join("\n");
        sections.push(makeSection(
          `github-repo-${repository.id}`,
          "github_repository",
          "github_api",
          repoUrl,
          repository.full_name,
          metadataText,
          repository.topics || [],
        ));

        if (!linkedKeys.has(repository.full_name.toLowerCase()) || repository.fork) continue;
        try {
          const [readme, languages, packageJson] = await Promise.all([
            githubContent(owner, repository.name, "README.md").catch(() => ""),
            githubRequest(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository.name)}/languages`).catch(() => ({})),
            githubContent(owner, repository.name, "package.json").catch(() => ""),
          ]);
          if (readme) {
            const readmeUrl = `${repoUrl}/blob/${repository.default_branch}/README.md`;
            for (const [chunkIndex, content] of chunkContent(readme.slice(0, 18000)).entries()) {
              sections.push(makeSection(
                `github-readme-${repository.id}-${chunkIndex + 1}`,
                "github_readme",
                "github_api",
                readmeUrl,
                `${repository.full_name} README`,
                content,
                [...(repository.topics || []), ...Object.keys(languages)],
              ));
            }
            repoRecord.contentAvailable = true;
            repoRecord.status = "available";
          }
          if (Object.keys(languages).length) {
            sections.push(makeSection(
              `github-languages-${repository.id}`,
              "github_languages",
              "github_api",
              `${repoUrl}/languages`,
              `${repository.full_name} languages`,
              `Public language breakdown: ${Object.keys(languages).join(", ")}.`,
            ));
          }
          if (packageJson) {
            try {
              const manifest = JSON.parse(packageJson);
              const dependencies = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
              if (dependencies.length) {
                sections.push(makeSection(
                  `github-dependencies-${repository.id}`,
                  "github_dependencies",
                  "github_api",
                  `${repoUrl}/blob/${repository.default_branch}/package.json`,
                  `${repository.full_name} dependencies`,
                  `The package manifest lists these dependencies and tools: ${dependencies.join(", ")}.`,
                ));
              }
            } catch {
              // Ignore malformed package manifests while retaining repo metadata and README.
            }
          }
          repoRecord.lastSuccessfulRetrieval = new Date().toISOString();
          repoRecord.contentAvailable = sections.some((section) => section.id.startsWith(`github-readme-${repository.id}-`));
        } catch (error) {
          repoRecord.status = "unavailable";
          repoRecord.description = error instanceof Error ? error.message : "Repository content unavailable";
        }
      }
    } catch (error) {
      profileSource.status = "unavailable";
      profileSource.description = error instanceof Error ? error.message : "GitHub profile unavailable";
    }
  }

  const repositoryOwners = new Set(linkedRepositories.map((source) =>
    new URL(source.url).pathname.split("/").filter(Boolean)[0]?.toLowerCase(),
  ));
  for (const repositorySource of linkedRepositories) {
    const [owner, repo] = new URL(repositorySource.url).pathname.split("/").filter(Boolean);
    if (!owner || !repo || !repositoryOwners.has(owner.toLowerCase())) continue;
    if (githubProfiles.some((profile) => new URL(profile.url).pathname.split("/").filter(Boolean)[0]?.toLowerCase() === owner.toLowerCase())) {
      continue;
    }
    try {
      const repository = await githubRequest(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
      repositorySource.title = repository.full_name;
      repositorySource.description = repository.description || "";
      repositorySource.status = "metadata_available";
      repositorySource.fork = repository.fork;
      repositorySource.archived = repository.archived;
      const readme = repository.fork ? "" : await githubContent(owner, repo, "README.md").catch(() => "");
      if (readme) {
        const readmeUrl = `${repository.html_url}/blob/${repository.default_branch}/README.md`;
        for (const [chunkIndex, content] of chunkContent(readme.slice(0, 18000)).entries()) {
          sections.push(makeSection(
            `github-readme-${repository.id}-${chunkIndex + 1}`,
            "github_readme",
            "github_api",
            readmeUrl,
            `${repository.full_name} README`,
            content,
          ));
        }
        repositorySource.contentAvailable = true;
        repositorySource.status = "available";
        repositorySource.lastSuccessfulRetrieval = new Date().toISOString();
      }
    } catch (error) {
      repositorySource.status = "unavailable";
      repositorySource.description = error instanceof Error ? error.message : "Repository unavailable";
    }
  }

  const genericSources = sources.filter((source) =>
    source.type === "professional_website" && !source.url.includes("localhost"),
  ).slice(0, maxGenericPages);
  for (const source of genericSources) {
    const result = await fetchRobotsAllowedPage(source.url).catch((error) => ({
      status: "unavailable",
      message: error instanceof Error ? error.message : "Request failed",
    }));
    source.status = result.status;
    if (result.status !== "available") {
      source.description = result.message || "";
      continue;
    }
    if ("json" in result) {
      const records = Array.isArray(result.json)
        ? result.json
        : Object.values(result.json || {}).find(Array.isArray) || [];
      let indexedRecords = 0;
      for (const [index, record] of records.entries()) {
        if (!record || typeof record !== "object") continue;
        const title = record.title || record.name;
        const url = record.url || record.guid || record.link;
        if (typeof title !== "string" || typeof url !== "string") continue;
        const recordPostId = sourceType(url) === "medium_article" ? mediumPostId(url) : "";
        const matchingArticle = articles.find((article) =>
          article.url.split("?")[0] === url.split("?")[0]
          || (recordPostId && mediumPostId(article.url) === recordPostId),
        );
        if (matchingArticle) {
          indexedRecords += 1;
          continue;
        }
        const body = [record.content, record.body, record.text].find((value) => typeof value === "string") || "";
        const bodyAvailable = Boolean(body);
        const normalizedUrl = new URL(url, source.url).href;
        const articleBody = body;
        const text = `Title: ${title}\n${record.pubDate || record.date ? `Publication date: ${record.pubDate || record.date}\n` : ""}Source URL: ${normalizedUrl}\n${bodyAvailable ? articleBody : "Full content was unavailable from this source; do not infer details from metadata."}`;
        sections.push(makeSection(
          `external-record-${sections.length + index + 1}`,
          "external_content_record",
          "public_json",
          normalizedUrl,
          title,
          text,
        ));
        sources.push({
          url: normalizedUrl,
          type: sourceType(normalizedUrl),
          title,
          description: bodyAvailable ? "Content extracted from linked public structured data." : "Only metadata was available from this source.",
          status: bodyAvailable ? "available" : "metadata_available",
          lastSuccessfulRetrieval: new Date().toISOString(),
          contentAvailable: bodyAvailable,
          associatedTopic: "",
        });
        indexedRecords += 1;
      }
      source.title = source.title || new URL(source.url).hostname;
      source.status = indexedRecords ? "available" : "unsupported";
      source.description = indexedRecords
        ? `Indexed ${indexedRecords} public structured records.`
        : "Structured response did not contain recognizable public content records.";
      source.lastSuccessfulRetrieval = indexedRecords ? new Date().toISOString() : null;
      source.contentAvailable = indexedRecords > 0;
      continue;
    }
    if ("pdf" in result) {
      const text = await extractPdf(result.pdf);
      source.title = source.title || new URL(source.url).pathname.split("/").pop() || "Public PDF";
      source.status = text ? "available" : "unsupported";
      source.description = text ? "Text extracted from a public PDF." : "PDF did not contain extractable text.";
      source.lastSuccessfulRetrieval = text ? new Date().toISOString() : null;
      source.contentAvailable = Boolean(text);
      if (text) {
        sections.push(makeSection(
          `pdf-${sections.length + 1}`,
          "external_pdf",
          "public_pdf",
          result.finalUrl,
          source.title,
          text,
        ));
      }
      continue;
    }
    const page = extractPage(result.html);
    source.title = page.title;
    source.description = page.description;
    source.lastSuccessfulRetrieval = new Date().toISOString();
    source.contentAvailable = Boolean(page.body || page.description);
    if (source.contentAvailable) {
      sections.push(makeSection(
        `web-${sections.length + 1}`,
        "external_professional_page",
        "public_webpage",
        result.finalUrl,
        page.title || source.url,
        [page.description, page.headings.join("\n"), page.body].filter(Boolean).join("\n").slice(0, maxPageCharacters),
      ));
    }

    const origin = new URL(result.finalUrl).origin;
    const relatedLinks = page.links
      .map(({ href, label }) => {
        try {
          const url = new URL(href, result.finalUrl);
          return url.origin === origin
            && url.protocol === "https:"
            && /docs?|documentation|projects?|case[-_]?stud(?:y|ies)|features?|readme/i.test(url.pathname)
            ? { url: url.href, label }
            : null;
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .slice(0, maxRelatedPagesPerSource);

    for (const [index, related] of relatedLinks.entries()) {
      const relatedSource = {
        url: related.url,
        type: "professional_website",
        title: related.label,
        description: "",
        status: "discovered",
        lastSuccessfulRetrieval: null,
        contentAvailable: false,
        associatedTopic: related.label || source.associatedTopic,
        discoveredFrom: source.url,
      };
      sources.push(relatedSource);
      const relatedResult = await fetchRobotsAllowedPage(related.url).catch((error) => ({
        status: "unavailable",
        message: error instanceof Error ? error.message : "Request failed",
      }));
      relatedSource.status = relatedResult.status;
      if (relatedResult.status !== "available" || "json" in relatedResult) {
        relatedSource.description = relatedResult.message || "Page did not contain readable HTML.";
        continue;
      }
      const relatedPage = extractPage(relatedResult.html);
      relatedSource.title = relatedPage.title || related.label;
      relatedSource.description = relatedPage.description;
      relatedSource.lastSuccessfulRetrieval = new Date().toISOString();
      relatedSource.contentAvailable = Boolean(relatedPage.body || relatedPage.description);
      if (relatedSource.contentAvailable) {
        sections.push(makeSection(
          `web-related-${sections.length + index + 1}`,
          "external_professional_page",
          "public_webpage",
          relatedResult.finalUrl,
          relatedPage.title || related.label,
          [relatedPage.description, relatedPage.headings.join("\n"), relatedPage.body].filter(Boolean).join("\n").slice(0, maxPageCharacters),
        ));
      }
    }
  }

  for (const source of sources) {
    if (source.type === "linkedin_profile") {
      const permission = await robotsAllows(source.url);
      source.status = permission.allowed ? "not_crawled" : "blocked";
      source.description = permission.allowed
        ? "Not crawled because automated LinkedIn profile extraction is unsupported."
        : permission.reason;
    } else if (source.type === "medium_article") {
      if (source.status === "discovered") {
        source.status = articles.length ? "available_via_rss" : "body_unavailable";
        source.contentAvailable = articles.some((article) => article.url.startsWith(source.url.split("?")[0]) && article.bodyAvailable);
        source.description = source.contentAvailable ? "Content included from the author's public Medium RSS feed." : "Full article body unavailable.";
      }
    }
  }

  for (const [index, source] of sources.entries()) {
    if (!source.contentAvailable) {
      sections.push(makeSourceReferenceSection(source, index));
    }
  }

  const articleStatus = articles.length && articles.every((article) => article.bodyAvailable)
    ? "available"
    : "body_unavailable";
  await fs.mkdir(path.dirname(sourceRegistryPath), { recursive: true });
  await Promise.all([
    fs.writeFile(sourceRegistryPath, `${JSON.stringify({
      generatedAt: new Date().toISOString(),
      discoveredFrom: "Portfolio source files",
      sources,
    }, null, 2)}\n`, "utf8"),
    fs.writeFile(knowledgePath, `${JSON.stringify({
      generatedAt: new Date().toISOString(),
      sections,
    }, null, 2)}\n`, "utf8"),
    fs.writeFile(articlesPath, `${JSON.stringify({
      status: articleStatus,
      fetchedAt: new Date().toISOString(),
      articles,
    }, null, 2)}\n`, "utf8"),
  ]);
  console.log(`Discovered ${sources.length} public links; indexed ${sections.length} knowledge sections and ${articles.length} Medium articles.`);
};

if (require.main === module) {
  ingestSources().catch((error) => {
    console.error("Could not build the public source registry.", error);
    process.exitCode = 1;
  });
}

module.exports = { cleanText, discoverUrls, extractPage, extractPdf, getRobotsRules, ingestSources, makeSourceReferenceSection, parseFeed, robotsAllows, sourceType };
