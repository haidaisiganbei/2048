import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('renders a GitHub repository link in the page chrome', () => {
  assert.match(html, /class="repo-link"/);
  assert.match(html, /href="https:\/\/github\.com\/haidaisiganbei\/2048"/);
  assert.match(html, /github\.com\/haidaisiganbei\/2048/);
});

test('positions the repository link at the top right of the page shell', () => {
  assert.match(css, /\.page-topbar\s*\{[^}]*justify-content:\s*flex-end;/s);
});
