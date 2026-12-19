/* kdata-works MCP Workbench — vanilla JS, no dependencies, static hosting only. */
(function () {
  'use strict';

  var TOKEN_CC = '${APIFY_TOKEN}';
  var CLIENTS = [
    { id: 'code', label: 'Claude Code' },
    { id: 'cursor', label: 'Cursor' },
    { id: 'desktop', label: 'Claude Desktop' }
  ];
  var HINTS = {
    code: 'Save as .mcp.json in your project root, or merge the mcpServers entries. Claude Code reads APIFY_TOKEN from the environment it starts in. Restart and check /mcp.',
    cursor: 'Add to ~/.cursor/mcp.json or the project .cursor/mcp.json, with APIFY_TOKEN set in Cursor\u2019s environment.',
    desktop: 'Add to claude_desktop_config.json and restart. Uses the mcp-remote bridge (Node.js 18+). Replace the placeholder with your Apify token.'
  };

  var state = {
    catalog: null,
    byKey: {},
    group: 'all',
    client: 'code',
    selected: [],
    focus: null,
    bundle: null,
    calls: 40
  };

  function $(id) { return document.getElementById(id); }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'text') node.textContent = v;
        else if (k === 'className') node.className = v;
        else node.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function usd(v, digits) {
    return '$' + v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function money(v) {
    if (v === 0) return '$0.00';
    if (v < 0.01) return '<$0.01';
    return usd(v, v >= 100 ? 0 : 2);
  }

  /* JSON with key highlighting, built from text nodes only. */
  function jsonNodes(value) {
    var text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    var frag = document.createDocumentFragment();
    var re = /("(?:\\.|[^"\\])*")(\s*:)?/g;
    var last = 0;
    var m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[2]) {
        frag.appendChild(el('span', { className: 'k', text: m[1] }));
        frag.appendChild(document.createTextNode(m[2]));
      } else {
        frag.appendChild(document.createTextNode(m[1]));
      }
      last = re.lastIndex;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  function setCode(pre, content, isJson) {
    pre.textContent = '';
    if (isJson) pre.appendChild(jsonNodes(content));
    else pre.textContent = content;
  }

  /* ---------- config generation ---------- */

  function selectedServers() {
    return state.selected.map(function (k) { return state.byKey[k]; }).filter(Boolean);
  }

  function buildConfig(client, servers) {
    var out = { mcpServers: {} };
    servers.forEach(function (s) {
      if (client === 'code') {
        out.mcpServers[s.key] = { type: 'http', url: s.remote_url, headers: { Authorization: 'Bearer ' + TOKEN_CC } };
      } else if (client === 'cursor') {
        out.mcpServers[s.key] = { url: s.remote_url, headers: { Authorization: 'Bearer ${env:APIFY_TOKEN}' } };
      } else {
        out.mcpServers[s.key] = {
          command: 'npx',
          args: ['-y', 'mcp-remote', s.remote_url, '--header', 'Authorization:${AUTH_HEADER}'],
          env: { AUTH_HEADER: 'Bearer <YOUR_APIFY_TOKEN>' }
        };
      }
    });
    return out;
  }

  function buildCli(servers) {
    return servers.map(function (s) {
      return 'claude mcp add --transport http ' + s.key + ' ' + s.remote_url +
        " --header 'Authorization: Bearer " + TOKEN_CC + "'";
    }).join('\n');
  }

  /* ---------- renderers ---------- */

  function renderTabs() {
    var wrap = $('group-tabs');
    wrap.textContent = '';
    var groups = [{ id: 'all', label: 'All', servers: state.catalog.servers.map(function (s) { return s.slug; }) }]
      .concat(state.catalog.groups);
    groups.forEach(function (g) {
      var b = el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(state.group === g.id), 'data-group': g.id
      }, [g.label, el('span', { className: 'count', text: String(g.servers.length) })]);
      wrap.appendChild(b);
    });

    var ct = $('client-tabs');
    ct.textContent = '';
    CLIENTS.forEach(function (c) {
      ct.appendChild(el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(state.client === c.id), 'data-client': c.id, text: c.label
      }));
    });
  }

  function renderBundles() {
    var wrap = $('bundle-list');
    wrap.textContent = '';
    state.catalog.bundles.forEach(function (b) {
      wrap.appendChild(el('button', {
        type: 'button', 'aria-pressed': String(state.bundle === b.id), 'data-bundle': b.id
      }, [b.title, el('span', { className: 'n', text: b.servers.length + ' servers' })]));
    });
    var note = $('bundle-note');
    var active = state.catalog.bundles.filter(function (b) { return b.id === state.bundle; })[0];
    note.textContent = '';
    if (!active) { note.hidden = true; return; }
    note.hidden = false;
    note.appendChild(el('p', { text: active.description }));
    var list = el('ol');
    active.prompts.forEach(function (p) { list.appendChild(el('li', { text: p })); });
    note.appendChild(el('details', null, [el('summary', { text: 'Three prompts to try' }), list]));
  }

  function groupHas(slug) {
    if (state.group === 'all') return true;
    var g = state.catalog.groups.filter(function (x) { return x.id === state.group; })[0];
    return g && g.servers.indexOf(slug) !== -1;
  }

  function renderLedger() {
    var ul = $('ledger');
    ul.textContent = '';
    state.catalog.servers.forEach(function (s) {
      if (!groupHas(s.slug)) return;
      var checked = state.selected.indexOf(s.key) !== -1;
      var id = 'chk-' + s.key;
      var srcNames = s.sources.map(function (x) { return x.name; })
        .filter(function (n) { return !/licen|legal|CC BY/i.test(n); }).join(', ');
      var li = el('li', {
        className: 'row' + (checked ? ' is-selected' : '') + (state.focus === s.key ? ' is-focused' : ''),
        'data-key': s.key
      }, [
        el('input', { type: 'checkbox', id: id, checked: checked, 'data-key': s.key, 'aria-label': 'Include ' + s.name }),
        el('div', { className: 'row-main' }, [
          el('button', { type: 'button', className: 'row-name', 'data-focus': s.key, 'aria-controls': 'explorer', 'aria-label': 'Show tools for ' + s.name, text: s.name.replace(/ MCP Server$/, '') }),
          el('span', { className: 'row-src', text: srcNames })
        ]),
        el('span', { className: 'num', text: String(s.tools.length) }),
        el('span', { className: 'num', text: usd(s.pricing.usd_per_call, 3) })
      ]);
      ul.appendChild(li);
    });
    var n = state.selected.length;
    var tools = selectedServers().reduce(function (a, s) { return a + s.tools.length; }, 0);
    $('sel-count').textContent = n ? n + ' selected, ' + tools + ' tools' : 'None selected';
  }

  function paramCell(p) {
    var bits = [];
    if (p.enum) bits.push(p.enum.join(', '));
    if (p['default'] !== undefined) bits.push('default ' + JSON.stringify(p['default']));
    if (p.minimum !== undefined || p.maximum !== undefined) bits.push((p.minimum !== undefined ? p.minimum : '') + '\u2013' + (p.maximum !== undefined ? p.maximum : ''));
    if (p.minItems !== undefined || p.maxItems !== undefined) bits.push((p.minItems || 0) + '\u2013' + (p.maxItems !== undefined ? p.maxItems : '') + ' items');
    if (p.format) bits.push(p.format);
    if (p.description) bits.push(p.description);
    return bits.join('; ');
  }

  function toolNode(t, open) {
    var head = el('summary', null, [
      el('span', null, [
        el('span', { className: 'tool-name', text: t.name }),
        t.units > 1 ? el('span', { className: 'tool-units', text: t.units + ' units' }) : null
      ]),
      el('span', { className: 'tool-desc', text: t.description })
    ]);
    var body = el('div', { className: 'tool-body' });
    if (t.params.length) {
      var tbody = el('tbody');
      t.params.forEach(function (p) {
        tbody.appendChild(el('tr', null, [
          el('td', { className: p.required ? 'req' : null, text: p.name + (p.required ? ' *' : '') }),
          el('td', { text: p.type || 'any' }),
          el('td', { text: paramCell(p) })
        ]));
      });
      body.appendChild(el('div', { className: 'table-scroll' }, [el('table', { className: 'params' }, [
        el('thead', null, [el('tr', null, [el('th', { text: 'Argument' }), el('th', { text: 'Type' }), el('th', { text: 'Allowed' })])]),
        tbody
      ])]));
    } else {
      body.appendChild(el('p', { className: 'muted', text: 'No arguments.' }));
    }
    if (t.example_args) {
      body.appendChild(el('p', { text: t.example_source === 'live_test' ? 'Example arguments from the server\u2019s live test suite' : 'Example arguments from the README' }));
      var pre = el('pre', { className: 'code light' });
      setCode(pre, t.example_args, true);
      body.appendChild(pre);
    } else {
      body.appendChild(el('p', { className: 'muted', text: 'The README has no example for this tool. Arguments marked * are required.' }));
    }
    if (t.output_note) {
      if (t.output_note.charAt(0) === '{') {
        body.appendChild(el('p', { text: 'Selected output fields' }));
        var out = el('pre', { className: 'code light' });
        var parsed = null;
        try { parsed = JSON.parse(t.output_note); } catch (e) { parsed = null; }
        setCode(out, parsed || t.output_note, !!parsed);
        body.appendChild(out);
      } else {
        body.appendChild(el('p', null, [el('strong', { text: 'Returns: ' }), t.output_note]));
      }
    }
    return el('details', { className: 'tool', open: open }, [head, body]);
  }

  function renderExplorer() {
    var s = state.byKey[state.focus];
    var root = $('explorer-body');
    root.textContent = '';
    if (!s) {
      root.appendChild(el('p', { className: 'muted', text: 'Choose a server name to see its tools.' }));
      return;
    }
    var p = s.pricing;
    var meta = el('div', { className: 'ex-meta' }, [
      el('span', null, [el('strong', { text: String(s.tools.length) }), ' read-only tools']),
      el('span', null, [el('strong', { text: usd(p.usd_per_call, 3) }), ' per successful call']),
      p.start_usd ? el('span', null, [el('strong', { text: usd(p.start_usd, 4) }), ' per Actor start']) : null,
      el('span', null, ['Memory ', el('strong', { text: s.memory_mb[0] + '\u2013' + s.memory_mb[1] + ' MB' })]),
      el('span', null, ['Version ', el('strong', { text: s.version })])
    ]);
    var urlCode = el('code', { text: s.remote_url });
    var head = el('div', { className: 'ex-head' }, [
      el('h2', { text: s.name }),
      el('p', { text: s.description }),
      meta,
      el('div', { className: 'ex-url' }, [urlCode])
    ]);
    root.appendChild(head);

    var srcList = el('p');
    s.sources.forEach(function (src, i) {
      if (i) srcList.appendChild(document.createTextNode(', '));
      srcList.appendChild(el('a', { href: src.url, rel: 'noopener', text: src.name }));
    });
    var srcSec = el('div', { className: 'ex-section' }, [el('h3', { text: 'Official data sources' }), srcList]);
    if (s.source_note) srcSec.appendChild(el('p', { className: 'hint', text: s.source_note }));
    root.appendChild(srcSec);

    var cav = el('ul', { className: 'caveats' });
    s.caveats.forEach(function (c) {
      cav.appendChild(el('li', null, [el('strong', { text: c.label + ': ' }), c.text]));
    });
    var cavSec = el('div', { className: 'ex-section' }, [el('h3', { text: 'Before you connect' }), cav]);
    if (s.env_vars.length) {
      var env = el('p', { className: 'env' }, ['Optional environment variables on the Actor: ']);
      s.env_vars.forEach(function (v, i) {
        if (i) env.appendChild(document.createTextNode(', '));
        env.appendChild(el('code', { text: v }));
      });
      cavSec.appendChild(env);
    }
    root.appendChild(cavSec);

    var toolsSec = el('div', { className: 'ex-section' }, [
      el('h3', null, ['Tools', el('span', { text: 'Open a tool for its input schema' })])
    ]);
    s.tools.forEach(function (t, i) { toolsSec.appendChild(toolNode(t, i === 0)); });
    root.appendChild(toolsSec);

    var so = s.sample_output;
    var pre = el('pre', { className: 'code light', tabindex: '0' });
    setCode(pre, so.json, true);
    root.appendChild(el('div', { className: 'ex-section' }, [
      el('h3', null, ['Sample output', el('span', { text: so.tool })]),
      el('p', { className: 'hint', text: so.note }),
      pre
    ]));
  }

  function renderConfig() {
    var servers = selectedServers();
    var pre = $('config-code');
    var cli = $('cli-code');
    var copyBtn = $('copy-config');
    $('config-hint').textContent = HINTS[state.client];
    if (!servers.length) {
      setCode(pre, 'Select at least one server to generate a config.', false);
      copyBtn.disabled = true;
    } else {
      setCode(pre, buildConfig(state.client, servers), true);
      copyBtn.disabled = false;
    }
    var showCli = state.client === 'code' && servers.length > 0;
    $('cli-block').hidden = !showCli;
    if (showCli) {
      cli.textContent = '';
      buildCli(servers).split('\n').forEach(function (line, i) {
        if (i) cli.appendChild(document.createTextNode('\n'));
        cli.appendChild(el('span', { className: 'cmd', text: line }));
      });
    }
  }

  function renderCost() {
    var servers = selectedServers();
    var calls = state.calls;
    $('calls-out').textContent = calls.toLocaleString('en-US');
    var bars = $('cost-bars');
    bars.textContent = '';
    var credit = state.catalog.free_credit_usd;
    if (!servers.length) {
      $('fig-month').textContent = '\u2013';
      $('fig-days').textContent = '\u2013';
      $('fig-calls').textContent = '\u2013';
      bars.appendChild(el('p', { className: 'empty', text: 'Select servers to estimate cost.' }));
      $('cost-assume').textContent = '';
      return;
    }
    var avg = servers.reduce(function (a, s) { return a + s.pricing.usd_per_call; }, 0) / servers.length;
    var daily = calls * avg;
    var days = credit / daily;
    $('fig-month').textContent = money(daily * 30);
    $('fig-days').textContent = days < 1 ? '< 1 day' : (days >= 365 ? '365+ days' : Math.floor(days).toLocaleString('en-US') + (Math.floor(days) === 1 ? ' day' : ' days'));
    $('fig-calls').textContent = Math.floor(credit / avg + 1e-9).toLocaleString('en-US');

    var perServer = servers.map(function (s) {
      return { s: s, month: (calls / servers.length) * 30 * s.pricing.usd_per_call };
    });
    var max = Math.max.apply(null, perServer.map(function (x) { return x.month; }));
    perServer.forEach(function (x) {
      var svg = svgEl('svg', { viewBox: '0 0 100 8', preserveAspectRatio: 'none', width: '100%', height: '8', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(svgEl('rect', { x: '0', y: '0', width: String(max ? (x.month / max) * 100 : 0), height: '8', rx: '0', fill: 'currentColor' }));
      bars.appendChild(el('div', { className: 'bar' }, [
        el('span', { className: 'bar-name', title: x.s.name, text: x.s.key }),
        el('span', { className: 'bar-track' }, [svg]),
        el('span', { className: 'bar-val', text: money(x.month) })
      ]));
    });
    var hasStart = servers.some(function (s) { return s.pricing.start_usd; });
    var multi = [];
    servers.forEach(function (s) {
      s.tools.forEach(function (t) { if (t.units > 1) multi.push(t.name + ' (' + t.units + ' units)'); });
    });
    var txt = 'Calls are split evenly across ' + servers.length + (servers.length === 1 ? ' server' : ' servers') +
      ' at proposed per-call rates (average ' + usd(avg, 4) + '). Failed and invalid calls are not charged.';
    if (multi.length) txt += ' ' + multi.join(', ') + ' cost more per call.';
    txt += hasStart ? ' Actor start fees ($0.0005 where listed) and platform compute are not included.' : ' Platform compute is not included.';
    $('cost-assume').textContent = txt;
  }

  function renderAll() {
    renderTabs();
    renderBundles();
    renderLedger();
    renderExplorer();
    renderConfig();
    renderCost();
    writeHash();
  }

  /* ---------- state helpers ---------- */

  function sortSelected() {
    var order = state.catalog.servers.map(function (s) { return s.key; });
    state.selected.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
  }

  function syncBundle() {
    var sel = state.selected.slice().sort().join(',');
    var match = state.catalog.bundles.filter(function (b) {
      return b.servers.map(function (slug) { return slug.replace(/-mcp-server$/, ''); }).sort().join(',') === sel;
    })[0];
    state.bundle = match ? match.id : null;
  }

  function writeHash() {
    var parts = [];
    if (state.selected.length) parts.push('s=' + state.selected.join(','));
    if (state.client !== 'code') parts.push('c=' + state.client);
    if (state.group !== 'all') parts.push('g=' + state.group);
    if (state.focus) parts.push('f=' + state.focus);
    var h = parts.join('&');
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', h ? '#' + h : window.location.pathname + window.location.search);
    }
  }

  function readHash() {
    var h = window.location.hash.replace(/^#/, '');
    if (!h) return false;
    var got = false;
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      var k = kv.slice(0, i);
      var v = decodeURIComponent(kv.slice(i + 1));
      if (k === 's') {
        state.selected = v.split(',').filter(function (x) { return state.byKey[x]; });
        got = true;
      } else if (k === 'c' && CLIENTS.some(function (c) { return c.id === v; })) state.client = v;
      else if (k === 'g' && state.catalog.groups.some(function (g) { return g.id === v; })) state.group = v;
      else if (k === 'f' && state.byKey[v]) state.focus = v;
    });
    return got;
  }

  function copyText(text, btn) {
    function done() {
      btn.textContent = 'Copied';
      btn.setAttribute('data-done', 'true');
      window.setTimeout(function () { btn.textContent = 'Copy'; btn.removeAttribute('data-done'); }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else {
      fallback(text);
      done();
    }
  }

  function fallback(text) {
    var ta = el('textarea', { readonly: true, 'aria-hidden': 'true', className: 'visually-hidden' });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
  }

  /* ---------- events ---------- */

  function bind() {
    $('group-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-group]');
      if (!b) return;
      state.group = b.getAttribute('data-group');
      renderAll();
    });
    $('client-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-client]');
      if (!b) return;
      state.client = b.getAttribute('data-client');
      renderAll();
    });
    $('bundle-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-bundle]');
      if (!b) return;
      var bundle = state.catalog.bundles.filter(function (x) { return x.id === b.getAttribute('data-bundle'); })[0];
      state.selected = bundle.servers.map(function (slug) { return slug.replace(/-mcp-server$/, ''); });
      sortSelected();
      state.bundle = bundle.id;
      state.group = 'all';
      state.focus = state.selected[0];
      renderAll();
    });
    $('ledger').addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'checkbox') return;
      var key = t.getAttribute('data-key');
      var i = state.selected.indexOf(key);
      if (t.checked && i === -1) state.selected.push(key);
      if (!t.checked && i !== -1) state.selected.splice(i, 1);
      sortSelected();
      syncBundle();
      if (t.checked) state.focus = key;
      renderAll();
      var again = $('chk-' + key);
      if (again) again.focus();
    });
    $('ledger').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-focus]');
      if (!b) return;
      state.focus = b.getAttribute('data-focus');
      renderAll();
      if (window.matchMedia('(max-width: 820px)').matches) $('explorer').scrollIntoView({ block: 'start' });
      var again = document.querySelector('button[data-focus="' + state.focus + '"]');
      if (again && !window.matchMedia('(max-width: 820px)').matches) again.focus();
    });
    $('select-visible').addEventListener('click', function () {
      state.catalog.servers.forEach(function (s) {
        if (groupHas(s.slug) && state.selected.indexOf(s.key) === -1) state.selected.push(s.key);
      });
      sortSelected();
      syncBundle();
      renderAll();
    });
    $('clear-sel').addEventListener('click', function () {
      state.selected = [];
      state.bundle = null;
      renderAll();
    });
    $('calls').addEventListener('input', function (e) {
      state.calls = parseInt(e.target.value, 10) || 1;
      renderCost();
    });
    $('copy-config').addEventListener('click', function (e) {
      copyText($('config-code').textContent, e.currentTarget);
    });
    $('copy-cli').addEventListener('click', function (e) {
      copyText($('cli-code').textContent, e.currentTarget);
    });
  }

  function init(catalog) {
    state.catalog = catalog;
    catalog.servers.forEach(function (s) { state.byKey[s.key] = s; });
    if (!readHash()) {
      var first = catalog.bundles.filter(function (b) { return b.id === 'devsecops'; })[0] || catalog.bundles[0];
      state.selected = first.servers.map(function (slug) { return slug.replace(/-mcp-server$/, ''); });
    }
    sortSelected();
    syncBundle();
    if (!state.focus) state.focus = state.selected[0] || catalog.servers[0].key;
    state.calls = parseInt($('calls').value, 10) || 40;
    bind();
    window.addEventListener('hashchange', function () {
      if (readHash()) { sortSelected(); syncBundle(); renderAll(); }
    });
    renderAll();
  }

  function fail(msg) {
    $('explorer-body').textContent = '';
    $('explorer-body').appendChild(el('p', { text: 'catalog.json could not be loaded (' + msg + '). Serve this folder over HTTP, for example with python3 -m http.server.' }));
  }

  document.addEventListener('DOMContentLoaded', function () {
    fetch('catalog.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(init)
      .catch(function (e) { fail(e.message); });
  });
})();
