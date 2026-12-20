import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const requireFromAstro = createRequire(import.meta.resolve('astro/package.json'));
const requireFromSharp = createRequire(import.meta.resolve('sharp'));
const semver = requireFromSharp('semver');
const lock = readFileSync(new URL('../bun.lock', import.meta.url), 'utf8');

// Check nested copies as well as hoisted ones, including Miniflare tooling.
const patchedRanges = {
  // December 2026 image URL, action middleware, and HTML escaping fixes.
  astro: '>=7.4.14',
  '@astrojs/internal-helpers': '>=0.13.3',
  '@astrojs/runtime': '>=0.1.3',
  devalue: '>=5.9.3',
  'http-cache-semantics': '>=4.3.0',
  // GHSA-rfgr-cjwv-66j6 affects range parsing in Sharp's semver dependency.
  semver: '>=7.8.6',
  sharp: '>=0.35.5',
  'smol-toml': '>=1.9.0',
  'source-map-js': '>=1.2.2',
  // Unifont can pick up the December fixes. Cloudflare still pins the November 7.x release.
  undici: '^6.28.1 || ^7.30.2 || >=8.14.1',
  // Includes the November 2026 Vite dev-server advisory GHSA-p4f5-76q4-ffq7.
  vite: '~8.2.5 || >=8.3.7',
  // GHSA-37g9-w4hg-h9qr.
  ws: '>=8.23.0',
  // October 2026 Zod resource-exhaustion advisories.
  zod: '>=4.6.6',
};

for (const [name, range] of Object.entries(patchedRanges)) {
  test(`all locked ${name} copies meet the recorded security floor`, () => {
    const entries = [...lock.matchAll(/^\s*"([^"]+)": \["((?:@[^/"@]+\/)?[^"@]+)@([^"]+)"/gm)]
      .filter(([, , packageName]) => packageName === name);
    assert.ok(entries.length > 0, `${name} must be present in the lockfile`);
    for (const [, path, , version] of entries) {
      assert.ok(semver.satisfies(version, range), `${path}@${version} must satisfy ${range}`);
    }
  });
}

const requireFromWrangler = createRequire(import.meta.resolve('wrangler/package.json'));
const requireFromMiniflare = createRequire(requireFromWrangler.resolve('miniflare'));
const requireFromUnifont = createRequire(requireFromAstro.resolve('unifont'));

test('Miniflare resolves ws with the automatic pong queue limit', () => {
  const { version } = requireFromMiniflare('ws/package.json');
  assert.ok(semver.satisfies(version, '>=8.23.0'), `ws@${version} must be at least 8.23.0`);
});

for (const [name, requireFromOwner, range] of [
  ['The font downloader', requireFromUnifont, '^8.14.1'],
  ['Miniflare', requireFromMiniflare, '^7.30.2'],
  ['Wrangler', requireFromWrangler, '^7.30.2'],
]) {
  test(`${name} resolves Undici at its recorded security floor`, () => {
    const { version } = requireFromOwner('undici/package.json');
    assert.ok(semver.satisfies(version, range), `undici@${version} must satisfy ${range}`);
  });
}

for (const [name, requireFromOwner] of [
  ['font fetches', requireFromUnifont],
  ['Miniflare fetches', requireFromMiniflare],
]) {
  test(`${name} verify uppercase and mixed-case integrity tokens without accepting tampered content`, async () => {
    const { fetch } = await import(requireFromOwner.resolve('undici'));
    const digest = createHash('sha256').update('trusted').digest('base64');
    for (const algorithm of ['sha256', 'SHA256', 'Sha256']) {
      const integrity = `${algorithm}-${digest}`;
      assert.equal(await (await fetch('data:,trusted', { integrity })).text(), 'trusted');
      await assert.rejects(fetch('data:,tampered', { integrity }), /fetch failed/);
    }
    assert.equal(await (await fetch('data:,unpinned')).text(), 'unpinned');
  });
}

test('Vite rejects protocol-relative script injection during HTML transformation', async (t) => {
  const { createServer } = await import(requireFromAstro.resolve('vite'));
  const server = await createServer({
    configFile: false,
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());
  const html = '<script type="module">console.log("trusted")</script>';
  const transformed = await server.transformIndexHtml('//evil.example/payload.js?/../../package.json', html);
  assert.ok(!transformed.includes('src="//evil.example/'), transformed);
  const normal = await server.transformIndexHtml('/index.html', html);
  assert.ok(normal.includes('type="module"'));
  assert.ok(!normal.includes('evil.example'));
});

for (const [kind, schema, container] of [
  ['array', (z, element) => z.array(element).max(1), (items) => items],
  ['set', (z, element) => z.set(element).max(1), (items) => new Set(items)],
  ['map', (z, element) => z.map(z.string(), element).max(1),
    (items) => new Map(items.map((value, index) => [String(index), value]))],
]) {
  test(`Zod rejects an oversized ${kind} before parsing its elements`, async () => {
    const { z } = await import(requireFromAstro.resolve('zod'));
    let parsed = 0;
    const bounded = schema(z, z.preprocess((value) => { parsed++; return value; }, z.number()));
    const oversized = bounded.safeParse(container([1, 2]));
    assert.equal(oversized.success, false);
    assert.equal(oversized.error.issues[0].code, 'too_big');
    assert.equal(parsed, 0, 'oversized collections must not allocate per-element validation results');
    assert.equal(bounded.safeParse(container([])).success, true);
    assert.equal(bounded.safeParse(container([1])).success, true);
    assert.equal(parsed, 1);
    assert.equal(bounded.safeParse(container(['invalid'])).success, false);
  });
}

test('serializing a Node Buffer view does not disclose its backing buffer', async () => {
  const { stringify, parse } = await import(requireFromAstro.resolve('devalue'));
  const backing = Buffer.from([91, 92, 10, 20, 93, 94]);
  const view = backing.subarray(2, 4);
  const restored = parse(stringify(view));
  assert.deepEqual([...restored], [10, 20]);
  assert.deepEqual([...new Uint8Array(restored.buffer)], [10, 20]);
  assert.deepEqual(parse(stringify(Buffer.alloc(0))), new Uint8Array());
});

const astroPackage = import.meta.resolve('astro/package.json');
const { stringifyAnimation } = await import(new URL('dist/runtime/server/transition.js', astroPackage));
const { renderJSX } = await import(new URL('dist/runtime/server/jsx.js', astroPackage));
const { jsx } = await import('astro/jsx-runtime');
const { renderComponentToString } = await import(new URL('dist/runtime/server/render/component.js', astroPackage));

for (const [renderer, renderTag] of [
  ['Astro', (tag) => renderComponentToString({ renderers: [] }, 'DynamicTag', tag, {})],
  ['JSX', async (tag) => String(await renderJSX({ renderers: [] }, jsx(tag, {})))],
]) {
  test(`${renderer} dynamic tag names cannot inject attributes`, async () => {
    for (const tag of ['img/src/onerror=alert(1)', 'img onerror=alert(1)', 'img=onerror']) {
      assert.match(await renderTag(tag), /^<img\s*\/?>$/);
    }
    for (const tag of ['div', 'my-element', 'h2']) {
      assert.equal(await renderTag(tag), `<${tag}></${tag}>`);
    }
  });

  test(`${renderer} rejects dynamic tag names without a valid leading element`, async () => {
    for (const tag of ['', '!--', '/img', '1div']) {
      await assert.rejects(async () => renderTag(tag));
    }
  });
}

test('image containment rejects case-variant sibling directories on POSIX paths', async () => {
  const { isParentDirectory } = await import(requireFromAstro.resolve('@astrojs/internal-helpers/path'));
  assert.equal(isParentDirectory('/srv/app/dist/client/', '/srv/app/DIST/client/secret.png'), false);
  assert.equal(isParentDirectory('/srv/app/dist/client/', '/srv/app/dist/client/image.png'), true);
  assert.equal(isParentDirectory('/srv/app/dist/client/', '/srv/app/dist/client/nested/image.png'), true);
  assert.equal(isParentDirectory('/srv/app/dist/client/', '/srv/app/dist/client-extra/image.png'), false);
  assert.equal(isParentDirectory('/srv/app/dist/client/', '/srv/app/secret.png'), false);
});

test('the declared Node minimum supports the patched Astro release', () => {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(semver.gte(semver.minVersion(manifest.engines.node), '22.23.4'));
});

test('transition animation properties cannot inject CSS rules', () => {
  for (const property of ['name', 'duration', 'delay', 'easing', 'direction', 'fillMode']) {
    const css = stringifyAnimation({ name: 'fade', [property]: '1ms;}#injected{color:red' });
    assert.ok(!css.includes(';}#injected{'), `${property} must contain CSS delimiters`);
    assert.ok(css.includes('\\3B \\7D #injected\\7B color:red'));
  }
});

test('transition animations preserve CSS functions, numeric durations, and multiple animations', () => {
  const duration = 'calc(1s + var(--transition-delay, 200ms))';
  const css = stringifyAnimation([{ name: 'fade', duration }, { name: 'slide', duration: 125 }]);
  assert.ok(css.includes(`animation-duration: ${duration}, 125ms;`));
  assert.ok(css.includes('animation-name: fade, slide;'));
});

for (const tag of ['script', 'style']) {
  test(`dynamic JSX ${tag} children cannot terminate their element`, async () => {
    const payload = `</${tag}><script id="injected">alert(1)</script>`;
    const html = String(await renderJSX({}, jsx(tag, { children: payload })));
    assert.ok(!html.includes('<script id="injected">'));
    assert.equal(html.split(`</${tag}>`).length - 1, 1);
    assert.equal(String(await renderJSX({}, jsx(tag, { children: '' }))), `<${tag}></${tag}>`);
    const trusted = tag === 'script' ? 'console.log("trusted")' : 'p::before { content: "trusted"; }';
    assert.equal(
      String(await renderJSX({}, jsx(tag, { 'set:html': trusted }))),
      `<${tag}>${trusted}</${tag}>`,
    );
  });
}

// Bundled packages are invisible to lockfile audits. Check the published bundle
// markers as well, using the fixed versions recorded in Wrangler 4.158.0.
const bundledSources = [
  readFileSync(new URL('wrangler-dist/cli.js', import.meta.resolve('wrangler/package.json')), 'utf8'),
  readFileSync(requireFromWrangler.resolve('miniflare'), 'utf8'),
];
for (const [name, range] of Object.entries({
  'brace-expansion': '^2.1.7 || >=5.0.12',
  minimatch: '^5.1.9 || >=10.2.5',
  'fast-xml-parser': '>=4.5.5',
  'shell-quote': '>=1.11.0',
  yaml: '>=2.8.3',
})) {
  test(`Wrangler and Miniflare bundle patched ${name} copies`, () => {
    const versions = bundledSources.flatMap((source) =>
      [...source.matchAll(new RegExp(`${name}@([0-9]+\\.[0-9]+\\.[0-9]+)`, 'g'))]
        .map((match) => match[1]));
    assert.ok(versions.length > 0, `${name} must be identifiable in the published bundles`);
    for (const version of versions) {
      assert.ok(semver.satisfies(version, range), `${name}@${version} must satisfy ${range}`);
    }
  });
}

// Wrangler 4.159.0 fixes Miniflare's bundled browser download/proxy graph.
// These copies are bundled JavaScript, so the lockfile audit cannot see them.
for (const [name, range] of Object.entries({
  devalue: '>=5.9.4',
  'basic-ftp': '>=6.2.1',
  socks: '>=2.8.10',
  'ip-address': '>=10.7.6',
})) {
  test(`Miniflare bundles patched ${name} for browser and proxy tooling`, () => {
    const versions = [...bundledSources[1].matchAll(new RegExp(`${name}@([0-9]+\\.[0-9]+\\.[0-9]+)`, 'g'))]
      .map((match) => match[1]);
    assert.ok(versions.length > 0, `${name} must be identifiable in the Miniflare bundle`);
    for (const version of versions) {
      assert.ok(semver.satisfies(version, range), `${name}@${version} must satisfy ${range}`);
    }
  });
}

test('Miniflare uses the patched browser archive extractor', () => {
  assert.ok(!bundledSources[1].includes('tar-fs@3.1.0'), 'the old browser archive extractor must be removed');
  const versions = [...bundledSources[1].matchAll(/modern-tar@([0-9]+\.[0-9]+\.[0-9]+)/g)]
    .map((match) => match[1]);
  assert.ok(versions.length > 0, 'the replacement archive extractor must be identifiable');
  for (const version of versions) {
    assert.ok(semver.satisfies(version, '>=0.8.6'), `modern-tar@${version} must include the archive fixes`);
  }
});
