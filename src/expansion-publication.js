import { PT_PRIVATE_CONTENT } from "./private-content-pt.js";
import { SI_PRIVATE_CONTENT } from "./private-content-si.js";
import { RO_PRIVATE_CONTENT } from "./private-content-ro.js";
import { createNativeReviewChecklist } from "./native-review-packs.js";
import { enhanceExpansionSearchContent } from "./expansion-search-content.js";
import { enhanceRomaniaSearchContent } from "./expansion-search-content-ro.js";
import { enhanceSloveniaSearchContent } from "./expansion-search-content-si.js";
import { addExpansionPowerStationDecisionDiscovery, enhanceExpansionPowerStationContent, EXPANSION_POWER_STATION_ROUTES } from "./expansion-power-station-content.js";
import { addContextualGrowthLinks } from "./contextual-growth-links.js";
import { coreMoneyLinks } from "./homepage-money-routing.js";
import { syncHomepageMoneyLinksHtml, renderHomepageMoneyCard } from "./homepage-money-html.js";
import { enhanceExpansionMoneyGuideSeo, expansionMoneyGuideRoutes } from "./expansion-money-guide-seo.js";
import { addExpansionVoltageGuideDiscovery, expansionVoltageGuide, expansionVoltageGuideManifest } from "./expansion-voltage-guides.js";
import { PUBLIC_HREFLANG_GROUPS, buildHreflangTags } from "./public-hreflang-map.js";

const CONFIG = Object.freeze({
  pt: Object.freeze({ locale: "pt-PT", prefix: "/pt/", content: PT_PRIVATE_CONTENT, homeAlternates: ["pt-PT"] }),
  si: Object.freeze({ locale: "sl-SI", prefix: "/si/", content: SI_PRIVATE_CONTENT, homeAlternates: ["sl-SI"] }),
  ro: Object.freeze({ locale: "ro-RO", prefix: "/ro/", content: RO_PRIVATE_CONTENT, homeAlternates: ["ro-RO"] }),
});

const EXPANSION_ARTICLE_DATES = Object.freeze({ datePublished: "2026-08-30", dateModified: "2026-09-07" });
const EXPANSION_ARTICLE_MODIFIED_OVERRIDES = Object.freeze({
  "/pt/guias/lifepo4-vs-agm-autocaravana/": "2026-12-31",
  "/ro/ghiduri/lifepo4-sau-agm-autorulota/": "2026-12-31",
  "/si/vodici/lifepo4-ali-agm-avtodom/": "2026-12-31",
  "/pt/guias/quantos-watts-paineis-solares-autocaravana/": "2026-12-31",
  "/ro/ghiduri/cate-panouri-solare-autorulota/": "2026-12-31",
  "/si/vodici/koliko-soncnih-panelov-avtodom/": "2026-12-31",
  "/pt/guias/carregador-230v-bateria-autocaravana/": "2026-12-31",
  "/ro/ghiduri/incarcator-230v-baterie-autorulota/": "2026-12-31",
  "/si/vodici/230v-polnilnik-baterije-avtodom/": "2026-12-31",
  "/pt/guias/carregador-dc-dc-autocaravana/": "2027-01-01",
  "/ro/ghiduri/incarcator-dc-dc-autorulota/": "2027-01-01",
  "/si/vodici/dc-dc-polnilnik-avtodom/": "2027-01-01",
  "/pt/guias/como-escolher-controlador-mppt/": "2026-12-31",
  "/ro/ghiduri/regulator-mppt-autorulota/": "2026-12-31",
  "/si/vodici/mppt-regulator-avtodom/": "2026-12-31",
  "/pt/guias/capacidade-bateria-autocaravana/": "2026-11-17",
  "/si/vodici/kapaciteta-baterije-avtodom/": "2026-11-17",
  "/pt/guias/sistema-eletrico-completo-autocaravana/": "2026-11-17",
  "/si/vodici/elektricni-sistem-avtodom/": "2026-11-17",
});
const EXPANSION_ARTICLE_COPY = Object.freeze({
  pt: Object.freeze({ about: "/pt/sobre-o-projeto/", byline: "Publicado em 30 de agosto de 2026 · Autor:" }),
  ro: Object.freeze({ about: "/ro/despre-proiect/", byline: "Publicat la 30 august 2026 · Autor:" }),
  si: Object.freeze({ about: "/si/o-projektu/", byline: "Objavljeno 30. avgusta 2026 · Avtor:" }),
});

const EXPANSION_HOME_GUIDE_PREVIEW = Object.freeze({
  pt: Object.freeze({ lang: "pt", eyebrow: "Guias práticos", title: "Compreende primeiro. Compra depois.", intro: "Cálculos, exemplos e regras de decisão para escolher cada componente do sistema com base nas necessidades reais da tua autocaravana.", action: "Ver todos os guias", hub: "/pt/guias/", chemistry: "/pt/guias/lifepo4-vs-agm-autocaravana/", chemistryLabel: "Decisão", chemistryTitle: "LiFePO₄ ou AGM?", chemistryDescription: "Energia útil, peso, frio, carregamento e custo total da mudança." }),
  ro: Object.freeze({ lang: "ro", eyebrow: "Ghiduri practice", title: "Înțelege mai întâi. Cumpără apoi.", intro: "Calcule, exemple și reguli clare de alegere pentru fiecare componentă a sistemului electric al autorulotei.", action: "Vezi toate ghidurile", hub: "/ro/ghiduri/", chemistry: "/ro/ghiduri/lifepo4-sau-agm-autorulota/", chemistryLabel: "Alegere", chemistryTitle: "LiFePO₄ sau AGM?", chemistryDescription: "Energie utilă, greutate, frig, încărcare și costul total al schimbării." }),
  si: Object.freeze({ lang: "sl", eyebrow: "Praktični vodniki", title: "Najprej razumi. Nato kupi.", intro: "Izračuni, primeri in jasna pravila za izbiro vsakega dela električnega sistema avtodoma.", action: "Poglej vse vodnike", hub: "/si/vodici/", chemistry: "/si/vodici/lifepo4-ali-agm-avtodom/", chemistryLabel: "Odločitev", chemistryTitle: "LiFePO₄ ali AGM?", chemistryDescription: "Uporabna energija, masa, mraz, polnjenje in skupni strošek zamenjave." }),
});

const EXPANSION_MONEY_GUIDE_SET = new Set(expansionMoneyGuideRoutes());

function addPublishedHomeGuidePreview(html, market) {
  const copy = EXPANSION_HOME_GUIDE_PREVIEW[market];
  if (!copy || !html.includes("</main>")) return html;
  if (html.includes('class="guide-preview"')) return syncHomepageMoneyLinksHtml(html, { lang: copy.lang });
  const [battery, solar] = coreMoneyLinks(copy.lang);
  if (!battery || !solar) throw new Error(`EXPANSION_HOME_MONEY_CARDS_MISSING:${market}`);
  const chemistry = `<a href="${copy.chemistry}"><span>${copy.chemistryLabel}</span><h3>${copy.chemistryTitle}</h3><p>${copy.chemistryDescription}</p></a>`;
  const cards = [battery, chemistry, solar].map((item) => typeof item === "string" ? item : renderHomepageMoneyCard(item).replace(" data-money-guide", "")).join("\n");
  const preview = `<section class="guide-preview" aria-labelledby="${market}-guide-preview-title"><div class="section-heading"><p class="eyebrow">${copy.eyebrow}</p><h2 id="${market}-guide-preview-title">${copy.title}</h2><p>${copy.intro}</p></div><div class="guide-preview-grid">${cards}</div><p class="guide-preview-action"><a class="button button-secondary" href="${copy.hub}">${copy.action} →</a></p></section>`;
  return syncHomepageMoneyLinksHtml(html.replace("</main>", `${preview}</main>`), { lang: copy.lang });
}

const EXPANSION_BREADCRUMB_COPY = Object.freeze({
  pt: Object.freeze({ home: "Início", hub: "Guias", aria: "Navegação estrutural" }),
  ro: Object.freeze({ home: "Acasă", hub: "Ghiduri", aria: "Navigare ierarhică" }),
  si: Object.freeze({ home: "Domov", hub: "Vodniki", aria: "Pot strani" }),
});

const PUBLIC_HOME_MARKETS = Object.freeze([
  Object.freeze({ market: "cz", locale: "cs-CZ", lang: "cs", href: "/", label: "CZ" }),
  Object.freeze({ market: "sk", locale: "sk-SK", lang: "sk", href: "/sk/", label: "SK" }),
  Object.freeze({ market: "pl", locale: "pl-PL", lang: "pl", href: "/pl/", label: "PL" }),
  Object.freeze({ market: "hu", locale: "hu-HU", lang: "hu", href: "/hu/", label: "HU" }),
  Object.freeze({ market: "pt", locale: "pt-PT", lang: "pt", href: "/pt/", label: "PT" }),
  Object.freeze({ market: "si", locale: "sl-SI", lang: "sl", href: "/si/", label: "SI" }),
  Object.freeze({ market: "ro", locale: "ro-RO", lang: "ro", href: "/ro/", label: "RO" }),
]);

const PUBLICATION_COPY_REPLACEMENTS = Object.freeze({
  pt: Object.freeze([
    ["Falhar fechado", "Sem validação, sem recomendação"],
    ["Versão privada em validação para Portugal.", "Calculadora para Portugal."],
    ["Versão privada em validação para Portugal", "Energia para autocaravanas"],
    ["Pré-visualização privada para Portugal — os resultados ainda não são publicados nem indexados.", "Estimativa com base nos consumos e no perfil de viagem selecionados."],
  ]),
  si: Object.freeze([
    ["Affiliate politika", "Politika partnerskih povezav"],
    ["Affiliate in neodvisnost", "Partnerske povezave in neodvisnost"],
    ["affiliate monetizacije", "partnerskih provizij"],
    ["affiliate povezave", "partnerske povezave"],
    ["affiliate povezavo", "partnersko povezavo"],
    ["affiliate omrežja", "partnerske mreže"],
    ["Fail closed", "Brez preverjanja ni priporočila"],
    ["Zasebna različica v preverjanju za Slovenijo.", "Kalkulator za Slovenijo."],
    ["Zasebna različica v preverjanju za Slovenijo", "Elektrika za avtodome"],
    ["Zasebni predogled za Slovenijo — rezultati še niso javno objavljeni ali indeksirani.", "Ocena temelji na izbranih porabnikih in načinu potovanja."],
  ]),
  ro: Object.freeze([
    ["Calculul primul", "Calculul înaintea produsului"],
    ["Fail closed", "Fără validare, fără recomandare"],
    ["Ce capacitate de baterie are nevoie o autorulotă?", "Ce capacitate trebuie să aibă bateria unei autorulote?"],
    ["Versiune privată în validare pentru România.", "Calculator pentru România."],
    ["Versiune privată în validare pentru România", "Energie pentru autorulote"],
    ["Previzualizare privată pentru România — rezultatele nu sunt încă publicate sau indexate.", "Estimarea folosește consumatorii aleși și modul de utilizare selectat."],
    [" h/day", " h/zi"],
    ["Dimensionează solarul", "Dimensionează sistemul solar"],
  ]),
});

export function expansionPublicationManifest(market) {
  const config = CONFIG[market];
  if (!config) throw new Error(`EXPANSION_PUBLICATION_UNKNOWN:${market}`);
  const trust = config.content.trust.map((page) => Object.freeze({ source: "content", route: `${config.prefix}${page.slug}/`, path: `${config.prefix.slice(1)}${page.slug}/index.html`, changefreq: "yearly", priority: "0.4" }));
  const guides = config.content.guides.map((page) => Object.freeze({ source: "content", route: `${config.prefix}${guideBase(market)}/${page.slug}/`, path: `${config.prefix.slice(1)}${guideBase(market)}/${page.slug}/index.html`, changefreq: "monthly", priority: "0.8" }));
  const voltageGuides = expansionVoltageGuideManifest(market);
  const hubRoute = `${config.prefix}${guideBase(market)}/`;
  return Object.freeze([
    Object.freeze({ source: "home", route: config.prefix, path: `${config.prefix.slice(1)}index.html`, changefreq: "weekly", priority: "0.9" }),
    Object.freeze({ source: "content", route: hubRoute, path: `${hubRoute.slice(1)}index.html`, changefreq: "weekly", priority: "0.9" }),
    ...trust,
    ...guides,
    ...voltageGuides,
  ]);
}

export function polishExpansionPublicationCopy(html, market) {
  const replacements = PUBLICATION_COPY_REPLACEMENTS[market];
  if (!replacements || typeof html !== "string") return html;
  return replacements.reduce((output, [from, to]) => output.split(from).join(to), html);
}

function addStaticHomeLanguageLinks(html, market) {
  const navPattern = /(<nav class="(?:header-nav|expansion-nav)"[^>]*>)([\s\S]*?)(<\/nav>)/;
  if (!navPattern.test(html)) return html;
  return html.replace(navPattern, (_full, open, body, close) => {
    const cleanBody = body.replace(/\s*<a\b[^>]*class="[^"]*\blanguage-switch\b[^"]*"[^>]*>[\s\S]*?<\/a>/g, "");
    const links = PUBLIC_HOME_MARKETS
      .filter((entry) => entry.market !== market)
      .map((entry) => `<a class="header-link language-switch" href="${entry.href}" hreflang="${entry.locale}" lang="${entry.lang}" aria-label="${entry.label}">${entry.label}</a>`)
      .join("");
    return `${open}${cleanBody}${links}${close}`;
  });
}

function hasHeadAlternate(html, language) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1] || "";
  return new RegExp(`<link\\s+[^>]*rel=["']alternate["'][^>]*hreflang=["']${language}["']`, "i").test(head)
    || new RegExp(`<link\\s+[^>]*hreflang=["']${language}["'][^>]*rel=["']alternate["']`, "i").test(head);
}

function synchronizePublicHreflang(html, route) {
  const group = Object.values(PUBLIC_HREFLANG_GROUPS).find((routes) => Object.values(routes).includes(route));
  if (!group) return html;
  const canonical = `https://mypowersetup.com${route}`;
  const tags = buildHreflangTags(group).join("\n");
  const withCanonical = /rel="canonical"/.test(html) ? html : html.replace("</head>", `  <link rel="canonical" href="${canonical}"></head>`);
  const output = withCanonical.replace(/\s*<link rel="alternate" hreflang="(?:cs-CZ|sk-SK|pl-PL|hu-HU|pt-PT|sl-SI|ro-RO|x-default)" href="[^"]+"\s*\/?>/g, "");
  const canonicalAtHeadEnd = new RegExp(`(<link rel="canonical" href="${escapeRegExp(canonical)}"\\s*\\/?>)\\s*</head>`);
  if (canonicalAtHeadEnd.test(output)) return output.replace(canonicalAtHeadEnd, `$1\n${tags}\n</head>`);
  return output.replace(new RegExp(`(<link rel="canonical" href="${escapeRegExp(canonical)}"\\s*\\/?>)`), `$1\n${tags}`);
}

function addExpansionGuideHubSchema(html, market, route) {
  const config = CONFIG[market];
  const copy = EXPANSION_BREADCRUMB_COPY[market];
  const hubRoute = config ? `${config.prefix}${guideBase(market)}/` : null;
  if (!config || !copy || route !== hubRoute) return html;

  const headingHtml = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "";
  const name = decodeHtmlText(headingHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  if (!name) return html;

  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)) {
    let href = match[1].split("#")[0].split("?")[0];
    if (href.startsWith("https://mypowersetup.com")) href = href.slice("https://mypowersetup.com".length);
    if (!href.startsWith(hubRoute) || href === hubRoute || !href.endsWith("/")) continue;
    if (!links.includes(href)) links.push(href);
  }
  if (links.length !== 12) return html;

  const canonical = `https://mypowersetup.com${route}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#collection`,
        url: canonical,
        name,
        inLanguage: config.locale,
        dateModified: EXPANSION_ARTICLE_DATES.dateModified,
        isPartOf: { "@type": "WebSite", "@id": "https://mypowersetup.com/#website", url: "https://mypowersetup.com/", name: "MyPowerSetup" },
        mainEntity: { "@id": `${canonical}#guides` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#guides`,
        numberOfItems: links.length,
        itemListElement: links.map((href, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: `https://mypowersetup.com${href}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: copy.home, item: `https://mypowersetup.com${config.prefix}` },
          { "@type": "ListItem", position: 2, name: copy.hub, item: canonical },
        ],
      },
    ],
  };

  const tag = `<script type="application/ld+json" data-guide-hub-schema>${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`;
  const cleaned = html.replace(/\s*<script\b[^>]*data-guide-hub-schema[^>]*>[\s\S]*?<\/script>\s*/gi, "");
  return cleaned.replace("</head>", `${tag}</head>`);
}

function enhanceExpansionArticleAuthority(html, market, route) {
  const config = CONFIG[market];
  const copy = EXPANSION_ARTICLE_COPY[market];
  const hubRoute = config ? `${config.prefix}${guideBase(market)}/` : null;
  if (!config || !copy || route === hubRoute || !route?.startsWith(hubRoute)) return html;

  let foundArticle = false;
  const author = { "@type": "Person", name: "Petr Gálík", url: `https://mypowersetup.com${copy.about}` };
  const publisher = { "@type": "Organization", name: "MyPowerSetup", url: "https://mypowersetup.com/" };
  let output = html.replace(/(<script\b[^>]*type=["\']application\/ld\+json["\'][^>]*>)([\s\S]*?)(<\/script>)/gi, (full, open, body, close) => {
    let json;
    try {
      json = JSON.parse(body);
    } catch {
      return full;
    }
    const nodes = Array.isArray(json?.["@graph"]) ? json["@graph"] : [json];
    const articles = nodes.filter((node) => node?.["@type"] === "Article");
    if (!articles.length) return full;
    foundArticle = true;
    for (const article of articles) {
      article.datePublished ||= EXPANSION_ARTICLE_DATES.datePublished;
      article.dateModified = [article.dateModified, EXPANSION_ARTICLE_MODIFIED_OVERRIDES[route] || EXPANSION_ARTICLE_DATES.dateModified].filter(Boolean).sort().at(-1);
      article.author = { ...author, ...(article.author || {}) };
      article.publisher = { ...publisher, ...(article.publisher || {}) };
    }
    return `${open}${JSON.stringify(json).replace(/</g, "\\u003c")}${close}`;
  });

  if (!foundArticle || output.includes("data-expansion-article-authority")) return output;
  const byline = `<p class="article-meta" data-expansion-article-authority>${copy.byline} <a rel="author" href="${copy.about}">Petr Gálík</a></p>`;
  const headerPattern = /(<main class="article"><header class="article-header">[\s\S]*?)(<\/header>)/;
  if (headerPattern.test(output)) return output.replace(headerPattern, `$1${byline}$2`);
  return output.replace('<main class="article">', `<main class="article">${byline}`);
}

function addExpansionGuideBreadcrumbs(html, market, route) {
  const config = CONFIG[market];
  const copy = EXPANSION_BREADCRUMB_COPY[market];
  const hubRoute = config ? `${config.prefix}${guideBase(market)}/` : null;
  if (!config || !copy || !hubRoute || route === hubRoute || !route?.startsWith(hubRoute)) return html;
  if (html.includes("data-expansion-breadcrumbs") || html.includes("data-expansion-breadcrumb-schema")) return html;

  const headingHtml = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.trim();
  if (!headingHtml) return html;
  const currentName = decodeHtmlText(headingHtml.replace(/<[^>]+>/g, "").trim());
  if (!currentName) return html;

  const items = [
    { position: 1, name: copy.home, item: `https://mypowersetup.com${config.prefix}` },
    { position: 2, name: copy.hub, item: `https://mypowersetup.com${hubRoute}` },
    { position: 3, name: currentName, item: `https://mypowersetup.com${route}` },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ position, name, item }) => ({
      "@type": "ListItem",
      position,
      name,
      item,
    })),
  };
  const visible = `<nav class="breadcrumbs" data-expansion-breadcrumbs aria-label="${escapeHtmlAttribute(copy.aria)}"><a href="${config.prefix}">${escapeHtmlAttribute(copy.home)}</a><span aria-hidden="true">›</span><a href="${hubRoute}">${escapeHtmlAttribute(copy.hub)}</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtmlAttribute(currentName)}</span></nav>`;
  const schemaTag = `<script type="application/ld+json" data-expansion-breadcrumb-schema>${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`;

  let output = html.replace("</head>", `${schemaTag}</head>`);
  const mainPattern = /(<main\b[^>]*>)/i;
  if (!mainPattern.test(output)) return output;
  return output.replace(mainPattern, `$1${visible}`);
}

function ensureExpansionArticleSchema(html, market, route) {
  if (/"@type"\s*:\s*"Article"/.test(html)) return html;
  const config = CONFIG[market];
  const base = guideBase(market);
  const page = config?.content.guides.find((guide) => route === `${config.prefix}${base}/${guide.slug}/`);
  if (!page) return html;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.heading || page.title,
    description: page.description || page.intro,
    inLanguage: config.locale,
    mainEntityOfPage: `https://mypowersetup.com${route}`,
    author: { "@type": "Person", name: "Petr Gálík" },
    publisher: { "@type": "Organization", name: "MyPowerSetup", url: "https://mypowersetup.com/" },
  };
  return html.replace("</head>", `<script type="application/ld+json" data-expansion-article-fallback>${JSON.stringify(schema)}</script></head>`);
}

export function publicizeExpansionHtml(html, market, route, { home = false } = {}) {
  const config = CONFIG[market];
  if (!config || !route?.startsWith(config.prefix)) throw new Error(`EXPANSION_PUBLICATION_ROUTE_INVALID:${market}`);
  if (typeof html !== "string" || !html.includes("<head")) throw new Error("EXPANSION_PUBLICATION_HTML_INVALID");
  let output = polishExpansionPublicationCopy(html, market).replace(/\s*<meta name="robots" content="noindex,nofollow,noarchive">\s*/g, "\n");
  output = enhanceExpansionSearchContent(output, market, route);
  output = enhanceRomaniaSearchContent(output, market, route);
  output = enhanceSloveniaSearchContent(output, market, route);
  output = enhanceExpansionPowerStationContent(output, market, route);
  output = addExpansionPowerStationDecisionDiscovery(output, market, route);
  output = addContextualGrowthLinks(output, market, route);
  output = addExpansionVoltageGuideDiscovery(output, market, route);
  output = addExpansionGuideHubSchema(output, market, route);
  output = ensureExpansionArticleSchema(output, market, route);
  output = enhanceExpansionArticleAuthority(output, market, route);
  output = addExpansionGuideBreadcrumbs(output, market, route);
  output = synchronizePublicHreflang(output, route);
  const canonical = `https://mypowersetup.com${route}`;
  const additions = [];
  if ((output.includes('data-component-kind="winter_battery"') || output.includes('data-component-kind="dc_charger"')) && !output.includes('/guide-comparison.css')) additions.push('<link rel="stylesheet" href="/guide-comparison.css">');
  if (!/rel="canonical"/.test(output)) additions.push(`<link rel="canonical" href="${canonical}">`);
  if (home) {
    output = addStaticHomeLanguageLinks(output, market);
    const alternates = [...PUBLIC_HOME_MARKETS.map(({ locale, href }) => [locale, `https://mypowersetup.com${href}`]), ["x-default", "https://mypowersetup.com/"]];
    for (const [language, href] of alternates) if (!hasHeadAlternate(output, language)) additions.push(`<link rel="alternate" hreflang="${language}" href="${href}">`);
    const marker = `__MPS_${market.toUpperCase()}_PUBLICATION__`;
    if (!output.includes(marker)) additions.push(`<script>globalThis.${marker}=true</script>`);
  }
  if (route === EXPANSION_POWER_STATION_ROUTES[market]) {
    for (const [alternateMarket, alternateRoute] of Object.entries(EXPANSION_POWER_STATION_ROUTES)) {
      const language = CONFIG[alternateMarket].locale;
      if (!hasHeadAlternate(output, language)) additions.push(`<link rel="alternate" hreflang="${language}" href="https://mypowersetup.com${alternateRoute}">`);
    }
  }
  if (route === expansionVoltageGuide(market)?.route) {
    for (const alternateMarket of Object.keys(CONFIG)) {
      const alternateGuide = expansionVoltageGuide(alternateMarket);
      const language = CONFIG[alternateMarket].locale;
      if (alternateGuide && !hasHeadAlternate(output, language)) additions.push(`<link rel="alternate" hreflang="${language}" href="https://mypowersetup.com${alternateGuide.route}">`);
    }
  }
  if (additions.length) output = output.replace("</head>", `  ${additions.join("\n  ")}\n</head>`);
  if (home) output = addPublishedHomeGuidePreview(output, market);
  if (EXPANSION_MONEY_GUIDE_SET.has(route) && output.includes('"@type":"FAQPage"')) {
    output = enhanceExpansionMoneyGuideSeo(output, route);
  }
  return output;
}

export function addExpansionHomeAlternate(html, market) {
  const config = CONFIG[market];
  if (!config || typeof html !== "string" || !html.includes("</head>")) throw new Error(`EXPANSION_HREFLANG_INVALID:${market}`);
  if (hasHeadAlternate(html, config.locale)) return html;
  const tag = `<link rel="alternate" hreflang="${config.locale}" href="https://mypowersetup.com${config.prefix}" />`;
  const xDefault = /<link rel="alternate" hreflang="x-default"[^>]*>/;
  if (xDefault.test(html)) return html.replace(xDefault, `${tag}\n    $&`);
  return html.replace("</head>", `  ${tag}\n</head>`);
}

export function publishedExpansionMarketsFromSitemap(xml, { exclude = null } = {}) {
  if (typeof xml !== "string") throw new TypeError("EXPANSION_SITEMAP_REQUIRED");
  return Object.freeze(Object.entries(CONFIG)
    .filter(([market, config]) => market !== exclude && xml.includes(`<loc>https://mypowersetup.com${config.prefix}</loc>`))
    .map(([market]) => market));
}

export function addExpansionRoutesToSitemap(xml, market) {
  if (typeof xml !== "string" || !xml.includes("</urlset>")) throw new Error("EXPANSION_SITEMAP_INVALID");
  const additions = expansionPublicationManifest(market)
    .filter(({ route }) => !xml.includes(`<loc>https://mypowersetup.com${route}</loc>`))
    .map(({ route, changefreq, priority }) => `  <url><loc>https://mypowersetup.com${route}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`);
  return additions.length ? xml.replace("</urlset>", `${additions.join("\n")}\n</urlset>`) : xml;
}

export function assessExpansionNativeApproval(market, evidence) {
  if (!CONFIG[market]) throw new Error(`EXPANSION_PUBLICATION_UNKNOWN:${market}`);
  const checklist = createNativeReviewChecklist(market, evidence);
  const languageReviewComplete = evidence?.languageEditorialReview === true || evidence?.nativeLanguageReview === true;
  const blockers = [
    !languageReviewComplete && "languageEditorialReview",
    evidence?.publicPublicationApproved !== true && "publicPublicationApproved",
    ...checklist.blockers,
  ].filter(Boolean);
  return Object.freeze({
    market,
    ready: blockers.length === 0,
    blockers: Object.freeze([...new Set(blockers)]),
    checklist,
  });
}

export function requireExpansionNativeApproval(market, evidence) {
  const assessment = assessExpansionNativeApproval(market, evidence);
  if (!assessment.ready) throw new Error(`EXPANSION_LANGUAGE_REVIEW_REQUIRED:${market}:${assessment.blockers.join(",")}`);
  return true;
}

function guideBase(market) {
  return market === "pt" ? "guias" : market === "si" ? "vodici" : "ghiduri";
}

function decodeHtmlText(value) {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function escapeHtmlAttribute(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
}
