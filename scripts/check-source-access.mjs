#!/usr/bin/env node

const checks = [
  {
    name: 'YouTube homepage',
    requests: [
      { url: 'https://www.youtube.com', kind: 'head' },
    ],
  },
  {
    name: 'YouTube oEmbed',
    requests: [
      {
        url: 'https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=GcNwDqqoafo&format=json',
        kind: 'json',
      },
    ],
  },
  {
    name: 'YouTube thumbnail',
    requests: [
      { url: 'https://img.youtube.com/vi/GcNwDqqoafo/hqdefault.jpg', kind: 'head' },
      { url: 'https://img.youtube.com/vi/1ClbYm_mgpk/hqdefault.jpg', kind: 'head' },
      { url: 'https://img.youtube.com/vi/QJIgDWol5CE/hqdefault.jpg', kind: 'head' },
    ],
  },
  {
    name: 'Figma',
    requests: [
      { url: 'https://www.figma.com/blog/', kind: 'head' },
      { url: 'https://www.figma.com/release-notes/', kind: 'head' },
    ],
  },
  {
    name: 'Anthropic',
    requests: [
      { url: 'https://www.anthropic.com/news', kind: 'head' },
      { url: 'https://support.claude.com/en/articles/12138966-release-notes', kind: 'head' },
    ],
  },
  {
    name: 'OpenAI',
    requests: [
      { url: 'https://help.openai.com/en/articles/6825453-chatgpt-release-notes', kind: 'head' },
      { url: 'https://openai.com/blog', kind: 'head' },
    ],
  },
  {
    name: 'NN/g',
    requests: [
      { url: 'https://www.nngroup.com/articles/', kind: 'head' },
    ],
  },
  {
    name: "Lenny's Newsletter",
    requests: [
      { url: 'https://www.lennysnewsletter.com/feed', kind: 'xml' },
      { url: 'https://www.lennysnewsletter.com/archive', kind: 'head' },
    ],
  },
  {
    name: 'Bolt',
    requests: [
      { url: 'https://bolt.new/blog', kind: 'head' },
      { url: 'https://docs.bolt.new/changelog', kind: 'head' },
    ],
  },
];

const options = parseArgs(process.argv.slice(2));
const results = [];

for (const check of checks) {
  results.push(await runCheck(check));
}

const overall = results.some(result => result.status === 'FAIL')
  ? 'FAIL'
  : results.some(result => result.status === 'WARNING')
    ? 'WARNING'
    : 'PASS';

if (options.json) {
  console.log(JSON.stringify({ overall, results }, null, 2));
} else {
  console.log(`Overall source access: ${overall}`);
  for (const result of results) {
    console.log(`${result.name}: ${result.status} - ${result.message}`);
  }
}

process.exit(overall === 'FAIL' ? 1 : 0);

async function runCheck(check) {
  const failures = [];
  let passWithFallback = false;
  let fallbackMessage = '';

  for (const [index, request] of check.requests.entries()) {
    const outcome = await probe(request);
    if (outcome.ok) {
      if (index > 0) {
        passWithFallback = true;
        fallbackMessage = `${request.url} (${outcome.note}); earlier endpoint(s) failed`;
      }
      return {
        name: check.name,
        status: 'PASS',
        message: passWithFallback ? fallbackMessage : `${request.url} (${outcome.note})`,
      };
    }
    failures.push(`${request.url} (${outcome.note})`);
  }

  const first = failures[0] || 'no probe attempted';
  return {
    name: check.name,
    status: 'WARNING',
    message: first,
  };
}

async function probe(request) {
  try {
    if (request.kind === 'head') {
      const response = await fetch(request.url, {
        method: 'HEAD',
        redirect: 'follow',
      });
      return response.ok
        ? { ok: true, note: `HTTP ${response.status}` }
        : { ok: false, note: `HTTP ${response.status}` };
    }

    const response = await fetch(request.url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        Accept: request.kind === 'json'
          ? 'application/json'
          : 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.1',
      },
    });
    if (!response.ok) {
      return { ok: false, note: `HTTP ${response.status}` };
    }

    const body = await response.text();
    if (request.kind === 'json') {
      JSON.parse(body);
      return { ok: true, note: `HTTP ${response.status}` };
    }
    if (request.kind === 'xml') {
      const normalized = body.toLowerCase();
      const looksLikeFeed = normalized.includes('<rss') || normalized.includes('<feed');
      return looksLikeFeed
        ? { ok: true, note: `HTTP ${response.status}` }
        : { ok: false, note: `HTTP ${response.status}, response was not RSS/Atom` };
    }

    return { ok: true, note: `HTTP ${response.status}` };
  } catch (error) {
    return { ok: false, note: error.message };
  }
}


function parseArgs(args) {
  return {
    json: args.includes('--json'),
  };
}
