// From the themer to a pull request: a branch, one commit with the theme's JSON file, and the pull request. The workflow
// .github/workflows/theme.yml does the rest. It works only where the page may talk to GitHub (GitHub Pages, your computer).
const REPO = { owner: 'DKirbi', name: 'za-govor', base: 'main', page: 'https://dkirbi.github.io/za-govor/themer/' };
const TOKEN_PAGE = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Za govor! themer', description: 'Lets the themer open pull requests in za-govor', target_name: REPO.owner, expires_in: 90, contents: 'write', pull_requests: 'write' });
const canSend = /\.github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);

// text <-> what fits in a link
const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));

/** sends a theme; say(text) tells what is happening. Returns { number, url, updated }. Throws an Error with a sentence to show. */
async function sendTheme({ token, slug, name, json, title, body, draft, say }) {
  const api = async (method, path, data) => {
    let r; try { r = await fetch('https://api.github.com/repos/' + REPO.owner + '/' + REPO.name + path, { method, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28' }, body: data && JSON.stringify(data), cache: 'no-store' }); }
    catch (e) { throw new Error('GitHub could not be reached. Check the connection and try again.'); }
    if (r.ok) return r.json();
    const why = (await r.json().catch(() => ({}))).message || '';
    if (r.status === 404 && method === 'GET') return null;
    if (r.status === 401) throw Object.assign(new Error('GitHub does not accept this token. It may have expired: make a new one.'), { token: true });
    if (r.status === 403 || r.status === 404) throw Object.assign(new Error('The token may not do this. It needs the repository za-govor, with Contents and Pull requests set to “Read and write”.'), { token: true });
    throw new Error(`GitHub said no (${r.status}): ${why}`);
  };
  const file = `/contents/themes/${slug}.tokens.json`, content = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  say('Looking for an open pull request …');
  const open = await api('GET', `/pulls?state=open&base=${REPO.base}&per_page=100`); if (!open) throw Object.assign(new Error('The token does not reach the repository za-govor.'), { token: true });
  const was = open.find(p => p.head.ref.startsWith(`theme/${slug}-`) && /^\d{6}-\d{4}$/.test(p.head.ref.slice(slug.length + 7)) && p.head.repo?.full_name === `${REPO.owner}/${REPO.name}`);
  let branch = was?.head.ref;
  if (!was) {
    say('Making a branch …');
    const main = await api('GET', `/git/ref/heads/${REPO.base}`), d = new Date(), two = n => String(n).padStart(2, '0');
    branch = `theme/${slug}-${two(d.getFullYear() % 100)}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}`;
    await api('POST', '/git/refs', { ref: 'refs/heads/' + branch, sha: main.object.sha });
  }
  say('Sending the theme …');
  const old = await api('GET', `${file}?ref=${encodeURIComponent(branch)}`);
  await api('PUT', file, { message: `Theme: ${name}`, content, branch, ...(old ? { sha: old.sha } : {}) });
  if (was) { await api('PATCH', `/pulls/${was.number}`, { title, body }); return { number: was.number, url: was.html_url, updated: true }; }
  say('Opening the pull request …');
  const pr = await api('POST', '/pulls', { title, body, head: branch, base: REPO.base, draft });
  return { number: pr.number, url: pr.html_url, updated: false };
}
