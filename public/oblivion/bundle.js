/* @ds-bundle: {"format":4,"namespace":"Oblivion","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Checkbox"},{"name":"Radio"},{"name":"Switch"},{"name":"SegmentedControl"},{"name":"Slider"},{"name":"Badge"},{"name":"TextField"},{"name":"NumberStepper"},{"name":"Select"},{"name":"Combobox"},{"name":"MultiSelect"},{"name":"TextArea"},{"name":"FileUpload"},{"name":"Breadcrumbs"},{"name":"Tabs"},{"name":"NavList"},{"name":"Menu"},{"name":"Pagination"},{"name":"Avatar"},{"name":"KeyValue"},{"name":"Table"},{"name":"Accordion"},{"name":"Link"},{"name":"Kbd"},{"name":"Notice"},{"name":"Toast"},{"name":"Progress"},{"name":"Spinner"},{"name":"Skeleton"},{"name":"EmptyState"},{"name":"Tooltip"},{"name":"Popover"},{"name":"Dialog"},{"name":"Drawer"},{"name":"CodeWell"},{"name":"CommandMenu"},{"name":"Logo"},{"name":"Icon"},{"name":"PipelineNode"},{"name":"ProfileMenu"},{"name":"ProfilePanel"},{"name":"GlassPanel"},{"name":"MorphShell"},{"name":"ShellDrawer"},{"name":"BentoGrid"},{"name":"BentoCell"},{"name":"AreaChart"},{"name":"LineChart"},{"name":"BarChart"},{"name":"ComposedChart"},{"name":"RadarChart"},{"name":"PieChart"},{"name":"RadialChart"},{"name":"SankeyChart"},{"name":"HeatmapChart"}]} */
(function () {
  var R = window.React, h = R.createElement, F = R.Fragment, useState = R.useState, useRef = R.useRef, useId = R.useId || function () { var r = useRef('ob-' + Math.random().toString(36).slice(2, 8)); return r.current; };

  function cx() { var o = []; for (var i = 0; i < arguments.length; i++) if (arguments[i]) o.push(arguments[i]); return o.join(' '); }
  function rest(p, keys) { var o = {}; for (var k in p) if (keys.indexOf(k) < 0) o[k] = p[k]; return o; }

  /* Icons: 24-unit grid, 1.6 stroke, round caps, drawn at 16px, stroked in currentColor. */
  var PATHS = {
    plus: [['path', { d: 'M12 5v14M5 12h14' }]],
    minus: [['path', { d: 'M5 12h14' }]],
    check: [['path', { d: 'm5 12 4 4L19 6' }]],
    copy: [['rect', { x: 8, y: 8, width: 12, height: 12, rx: 2 }], ['path', { d: 'M16 8V4H4v12h4' }]],
    warning: [['path', { d: 'm12 3 10 18H2Z' }], ['path', { d: 'M12 9v5m0 3v.1' }]],
    search: [['circle', { cx: 10, cy: 10, r: 6 }], ['path', { d: 'm15 15 5 5' }]],
    'chevron-down': [['path', { d: 'm5 9 7 7 7-7' }]],
    'chevron-right': [['path', { d: 'm8 5 7 7-7 7' }]],
    clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 6v6l4 2' }]],
    spinner: [['path', { d: 'M20 12a8 8 0 1 1-8-8' }]],
    close: [['path', { d: 'm6 6 12 12M6 18l12-12' }]]
  };
  function Icon(p) {
    var size = p.size || 16, parts = PATHS[p.name] || [];
    return h('svg', { className: cx('ob-icon', p.className), width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': p.label ? undefined : true, role: p.label ? 'img' : undefined, 'aria-label': p.label },
      parts.map(function (x, i) { return h(x[0], Object.assign({ key: i }, x[1])); }));
  }

  /* ---------- Actions & selection ---------- */
  function Button(p) {
    var variant = p.variant || 'secondary', size = p.size || 'md';
    var o = rest(p, ['variant', 'size', 'loading', 'iconStart', 'className', 'children']);
    return h('button', Object.assign({ type: 'button' }, o, {
      className: cx('ob-btn', 'ob-btn--' + variant, 'ob-btn--' + size, p.loading && 'is-loading', p.className),
      'aria-busy': p.loading || undefined,
      disabled: p.disabled
    }), p.loading ? h(Icon, { name: 'spinner', className: 'ob-spin' }) : (p.iconStart ? h(Icon, { name: p.iconStart }) : null), h('span', null, p.children));
  }
  function IconButton(p) {
    var o = rest(p, ['icon', 'label', 'className']);
    return h('button', Object.assign({ type: 'button' }, o, { className: cx('ob-iconbtn', p.className), 'aria-label': p.label, title: p.label }), h(Icon, { name: p.icon }));
  }
  function Checkbox(p) {
    var ctrl = p.checked !== undefined, st = useState(!!p.defaultChecked), on = ctrl ? p.checked : st[0];
    var state = p.indeterminate ? 'mixed' : on;
    function toggle() { if (p.disabled) return; var n = p.indeterminate ? true : !on; if (!ctrl) st[1](n); p.onChange && p.onChange(n); }
    return h('label', { className: cx('ob-check', p.disabled && 'is-disabled') },
      h('button', { type: 'button', role: 'checkbox', 'aria-checked': state, className: cx('ob-check__box', (on || p.indeterminate) && 'is-on'), onClick: toggle, disabled: p.disabled },
        p.indeterminate ? h(Icon, { name: 'minus' }) : on ? h(Icon, { name: 'check' }) : null),
      p.label ? h('span', { className: 'ob-text' }, p.label) : null);
  }
  function Radio(p) {
    var name = p.name, opts = p.options || [], ctrl = p.value !== undefined, st = useState(p.defaultValue), val = ctrl ? p.value : st[0];
    function pick(v) { if (!ctrl) st[1](v); p.onChange && p.onChange(v); }
    function key(e, i) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (!d) return; e.preventDefault(); var n = opts[(i + d + opts.length) % opts.length]; pick(n.value);
      var el = e.currentTarget.parentNode.parentNode.querySelectorAll('[role=radio]')[(i + d + opts.length) % opts.length]; el && el.focus();
    }
    return h('div', { role: 'radiogroup', 'aria-label': p.label || name, className: 'ob-stack' }, opts.map(function (o, i) {
      var on = o.value === val;
      return h('label', { key: o.value, className: 'ob-check' },
        h('button', { type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on || (val === undefined && i === 0) ? 0 : -1, className: 'ob-radio', onClick: function () { pick(o.value); }, onKeyDown: function (e) { key(e, i); } }, on ? h('span', { className: 'ob-radio__dot' }) : null),
        h('span', { className: 'ob-text' }, o.label));
    }));
  }
  function Switch(p) {
    var ctrl = p.checked !== undefined, st = useState(!!p.defaultChecked), on = ctrl ? p.checked : st[0];
    function toggle() { if (p.disabled) return; if (!ctrl) st[1](!on); p.onChange && p.onChange(!on); }
    return h('label', { className: cx('ob-check', p.disabled && 'is-disabled') },
      h('button', { type: 'button', role: 'switch', 'aria-checked': on, className: cx('ob-switch', on && 'is-on'), onClick: toggle, disabled: p.disabled }, h('span', { className: 'ob-switch__knob' })),
      p.label ? h('span', { className: 'ob-text' }, p.label) : null);
  }
  function SegmentedControl(p) {
    var opts = p.options || [], ctrl = p.value !== undefined, st = useState(p.defaultValue !== undefined ? p.defaultValue : (opts[0] && opts[0].value)), val = ctrl ? p.value : st[0];
    function pick(v) { if (!ctrl) st[1](v); p.onChange && p.onChange(v); }
    return h('div', { role: 'radiogroup', 'aria-label': p.label, className: 'ob-seg' }, opts.map(function (o, i) {
      var on = o.value === val;
      return h('button', { key: o.value, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1, className: cx('ob-btn', 'ob-btn--md', on ? 'ob-btn--primary' : 'ob-btn--ghost'), onClick: function () { pick(o.value); },
        onKeyDown: function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); var n = (i + d + opts.length) % opts.length; pick(opts[n].value); var b = e.currentTarget.parentNode.children[n]; b && b.focus(); } }, h('span', null, o.label));
    }));
  }
  function Slider(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, ctrl = p.value !== undefined, st = useState(p.defaultValue == null ? min : p.defaultValue), val = ctrl ? p.value : st[0], id = useId();
    var pct = (val - min) / (max - min) * 100;
    return h('div', { className: 'ob-stack' },
      h('div', { className: 'ob-row' }, h('label', { htmlFor: id, className: 'ob-text' }, p.label), h('output', { htmlFor: id, className: 'ob-mono' }, p.format ? p.format(val) : val)),
      h('input', { id: id, type: 'range', min: min, max: max, step: p.step || 1, value: val, className: 'ob-slider', style: { '--ob-fill': pct + '%', width: p.width || 320 }, 'aria-valuetext': p.format ? p.format(val) : undefined,
        onChange: function (e) { var v = Number(e.target.value); if (!ctrl) st[1](v); p.onChange && p.onChange(v); } }));
  }
  function Badge(p) {
    var tone = p.tone || 'neutral';
    return h('span', { className: cx('ob-badge', 'ob-badge--' + tone, p.className) }, h('span', null, p.children), tone === 'attention' ? h(Icon, { name: 'warning' }) : null);
  }

  /* ---------- Forms & input ---------- */
  function Field(p, control) {
    return h('div', { className: 'ob-field' },
      p.label ? h('label', { htmlFor: p.id, className: 'ob-text' }, p.label) : null,
      control,
      p.error ? h('div', { id: p.id + '-msg', className: 'ob-fielderror', role: 'alert' }, h(Icon, { name: 'warning' }), h('span', null, p.error))
        : p.hint ? h('div', { id: p.id + '-msg', className: 'ob-hint' }, p.hint) : null);
  }
  function TextField(p) {
    var gen = useId(), id = p.id || gen;
    var o = rest(p, ['label', 'hint', 'error', 'prefix', 'iconStart', 'shortcut', 'className', 'width']);
    return Field({ id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: cx('ob-input', p.error && 'is-invalid', p.disabled && 'is-disabled', p.readOnly && 'is-readonly', p.className), style: p.width ? { width: p.width } : null },
        p.iconStart ? h(Icon, { name: p.iconStart }) : null,
        p.prefix ? h('span', { className: 'ob-mono' }, p.prefix) : null,
        h('input', Object.assign({ id: id, 'aria-invalid': p.error ? true : undefined, 'aria-describedby': (p.error || p.hint) ? id + '-msg' : undefined }, o)),
        p.shortcut ? h('kbd', { className: 'ob-mono' }, p.shortcut) : null));
  }
  function NumberStepper(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 99 : p.max, ctrl = p.value !== undefined, st = useState(p.defaultValue == null ? min : p.defaultValue), val = ctrl ? p.value : st[0], id = useId();
    function set(v) { v = Math.max(min, Math.min(max, v)); if (!ctrl) st[1](v); p.onChange && p.onChange(v); }
    var pad = p.pad == null ? 2 : p.pad, shown = String(val).padStart(pad, '0');
    return Field({ id: id, label: p.label, hint: p.hint },
      h('div', { className: 'ob-input ob-stepper', style: { width: p.width || 160 } },
        h('button', { type: 'button', 'aria-label': 'Decrease', disabled: val <= min, onClick: function () { set(val - 1); } }, h(Icon, { name: 'minus' })),
        h('input', { id: id, className: 'ob-mono', inputMode: 'numeric', value: shown, role: 'spinbutton', 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': val,
          onChange: function (e) { var n = parseInt(e.target.value, 10); if (!isNaN(n)) set(n); },
          onKeyDown: function (e) { if (e.key === 'ArrowUp') { e.preventDefault(); set(val + 1); } if (e.key === 'ArrowDown') { e.preventDefault(); set(val - 1); } } }),
        h('button', { type: 'button', 'aria-label': 'Increase', disabled: val >= max, onClick: function () { set(val + 1); } }, h(Icon, { name: 'plus' }))));
  }
  function Select(p) {
    var gen = useId(), id = p.id || gen;
    var o = rest(p, ['label', 'hint', 'options', 'className', 'width']);
    return Field({ id: id, label: p.label, hint: p.hint },
      h('div', { className: cx('ob-input', 'ob-select', p.className), style: p.width ? { width: p.width } : null },
        h('select', Object.assign({ id: id }, o), (p.options || []).map(function (x) { var v = typeof x === 'string' ? { value: x, label: x } : x; return h('option', { key: v.value, value: v.value }, v.label); })),
        h(Icon, { name: 'chevron-down' })));
  }
  function Combobox(p) {
    var opts = p.options || [], st = useState(p.defaultQuery || ''), q = st[0], op = useState(p.defaultOpen != null ? p.defaultOpen : false), open = op[0], sel = useState(p.defaultValue), act = useState(0), id = useId();
    var shown = opts.filter(function (o) { return o.toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    function choose(v) { sel[1](v); st[1](v); op[1](false); p.onChange && p.onChange(v); }
    return Field({ id: id, label: p.label },
      h('div', { className: 'ob-combo' },
        h('div', { className: cx('ob-input', open && 'is-open'), style: { width: p.width || 260 } }, h(Icon, { name: 'search' }),
          h('input', { id: id, role: 'combobox', 'aria-expanded': open, 'aria-controls': id + '-list', 'aria-autocomplete': 'list', value: q, placeholder: p.placeholder,
            onChange: function (e) { st[1](e.target.value); op[1](true); act[1](0); }, onFocus: function () { op[1](true); },
            onKeyDown: function (e) {
              if (e.key === 'ArrowDown') { e.preventDefault(); op[1](true); act[1](Math.min(act[0] + 1, shown.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); act[1](Math.max(act[0] - 1, 0)); }
              else if (e.key === 'Enter' && open && shown[act[0]]) { e.preventDefault(); choose(shown[act[0]]); }
              else if (e.key === 'Escape') { op[1](false); }
            } })),
        open ? h('ul', { id: id + '-list', role: 'listbox', className: 'ob-panel ob-listbox', style: { width: p.width || 260 } },
          shown.length ? shown.map(function (o, i) {
            var on = o === sel[0];
            return h('li', { key: o, role: 'option', 'aria-selected': on, className: cx('ob-option', (i === act[0]) && 'is-active', on && 'is-selected'), onMouseDown: function (e) { e.preventDefault(); choose(o); } }, h('span', null, o), on ? h(Icon, { name: 'check' }) : null);
          }) : h('li', { className: 'ob-option ob-muted' }, 'No matches')) : null));
  }
  function MultiSelect(p) {
    var ctrl = p.value !== undefined, st = useState(p.defaultValue || []), val = ctrl ? p.value : st[0], id = useId();
    function remove(v) { var n = val.filter(function (x) { return x !== v; }); if (!ctrl) st[1](n); p.onChange && p.onChange(n); }
    return Field({ id: id, label: p.label, hint: p.hint },
      h('div', { className: 'ob-input ob-multi', style: { width: p.width || 260 }, id: id, role: 'group', 'aria-label': p.label },
        val.map(function (v) { return h('button', { key: v, type: 'button', className: 'ob-badge ob-badge--neutral ob-tag', 'aria-label': 'Remove ' + v, onClick: function () { remove(v); } }, v); }),
        h('span', { className: 'ob-grow' }), h(Icon, { name: 'chevron-down' })));
  }
  function TextArea(p) {
    var gen = useId(), id = p.id || gen, ctrl = p.value !== undefined, st = useState(p.defaultValue || ''), val = ctrl ? p.value : st[0];
    var o = rest(p, ['label', 'hint', 'maxLength', 'value', 'defaultValue', 'onChange', 'className']);
    return h('div', { className: 'ob-field' },
      p.label ? h('label', { htmlFor: id, className: 'ob-text' }, p.label) : null,
      h('textarea', Object.assign({ id: id, className: cx('ob-textarea', p.className), value: val, maxLength: p.maxLength, onChange: function (e) { if (!ctrl) st[1](e.target.value); p.onChange && p.onChange(e.target.value); } }, o)),
      p.maxLength ? h('div', { className: 'ob-mono', 'aria-live': 'polite' }, val.length + ' / ' + p.maxLength) : null,
      p.hint ? h('div', { className: 'ob-hint' }, p.hint) : null);
  }
  function FileUpload(p) {
    var ref = useRef(null), drag = useState(false);
    return h('div', { className: cx('ob-drop', drag[0] && 'is-over'), role: 'button', tabIndex: 0, 'aria-label': p.title,
      onClick: function () { ref.current && ref.current.click(); }, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ref.current && ref.current.click(); } },
      onDragOver: function (e) { e.preventDefault(); drag[1](true); }, onDragLeave: function () { drag[1](false); },
      onDrop: function (e) { e.preventDefault(); drag[1](false); p.onFiles && p.onFiles(e.dataTransfer.files); } },
      h(Icon, { name: 'plus' }), h('div', { className: 'ob-label' }, p.title || 'Drop a file here'), p.hint ? h('div', { className: 'ob-hint' }, p.hint) : null,
      h('input', { ref: ref, type: 'file', hidden: true, accept: p.accept, onChange: function (e) { p.onFiles && p.onFiles(e.target.files); } }));
  }

  /* ---------- Navigation & data ---------- */
  function Breadcrumbs(p) {
    var items = p.items || [];
    return h('nav', { 'aria-label': 'Breadcrumb' }, h('ol', { className: 'ob-crumbs' }, items.map(function (it, i) {
      var last = i === items.length - 1;
      return h('li', { key: i }, last ? h('span', { 'aria-current': 'page', className: 'ob-strong' }, it.label) : h('a', { href: it.href || '#' }, it.label), last ? null : h(Icon, { name: 'chevron-right' }));
    })));
  }
  /* ---------- Tabs: the morph shell's cut, turned into a tab ----------
     The active tab and its panel are ONE clipped shape, like the shell's panel: the tab is a tongue that rises out of the panel,
     with fillets where it meets the panel's top edge, and the rim traces the same outline. Two springs move the tongue's edges
     (the leading edge on the glide spring, the trailing one a little softer, so it stretches as it travels) and a third grows the
     panel to fit the content. Nothing re-renders per frame: the loop writes the path straight to the clip and the rim.
     Port of beUI's Morphing Tabs, with no Motion dependency. Drag (5px threshold) or Alt+Arrow reorders; onClose adds a close button. */
  var TAB_GLIDE = { k: 700, c: 50, m: 0.5 };   /* beUI SPRING_GLIDE */
  var TAB_TRAIL = { k: 460, c: 42, m: 0.5 };   /* the trailing edge lags: the liquid stretch */
  var TAB_BODY = { k: 520, c: 52, m: 0.6 };    /* the panel growing into its content */
  var TAB_GEO = { h: 40, radius: 12, tab: 8, fillet: 6 };
  var TAB_SWAP_MS = 320;                        /* dur-base: content swap, reorder settle */
  var TAB_EASE = 'cubic-bezier(.22, 1, .36, 1)'; /* ease-out-soft */
  function tabsPath(W, Ht, H, R, r, f, a, b) {
    var n = function (v) { return Math.round(v * 100) / 100; };
    var d = ['M ' + R + ' ' + H];
    if (a != null) d.push('H ' + n(a - f), 'A ' + f + ' ' + f + ' 0 0 0 ' + n(a) + ' ' + (H - f), 'V ' + r, 'A ' + r + ' ' + r + ' 0 0 1 ' + n(a + r) + ' 0',
      'H ' + n(b - r), 'A ' + r + ' ' + r + ' 0 0 1 ' + n(b) + ' ' + r, 'V ' + (H - f), 'A ' + f + ' ' + f + ' 0 0 0 ' + n(b + f) + ' ' + H);
    d.push('H ' + (W - R), 'A ' + R + ' ' + R + ' 0 0 1 ' + W + ' ' + (H + R), 'V ' + n(Ht - R), 'A ' + R + ' ' + R + ' 0 0 1 ' + (W - R) + ' ' + n(Ht),
      'H ' + R, 'A ' + R + ' ' + R + ' 0 0 1 0 ' + n(Ht - R), 'V ' + (H + R), 'A ' + R + ' ' + R + ' 0 0 1 ' + R + ' ' + H + ' Z');
    return d.join(' ');
  }
  function tabSpring(s, cfg, dt) {
    var a = (-cfg.k * (s.x - s.t) - cfg.c * s.v) / cfg.m;
    s.v += a * dt; s.x += s.v * dt;
  }
  function Tabs(p) {
    var ctx = R.useContext(ShellContext);
    var items = p.items || (p.tabs || []).map(function (t) { return { id: t.value, label: t.label, content: t.content, icon: t.icon, disabled: t.disabled }; });
    /* Content can also come from children marked data-tab="<id>" (markup that cannot put a node in an item). */
    var tabKids = R.Children.toArray(p.children);
    items = items.map(function (it) {
      if (it.content != null) return it;
      var mine = tabKids.filter(function (k) { return k && k.props && String(k.props['data-tab']) === String(it.id); });
      return mine.length ? Object.assign({}, it, { content: mine }) : it;
    });
    var byId = {}; items.forEach(function (it) { byId[it.id] = it; });
    var itemIds = items.map(function (it) { return it.id; }), itemKey = itemIds.join('\u0001');
    /* Order is ours while a drag is in flight; whenever the consumer reorders `items`, theirs wins. */
    var orderSt = useState(itemIds), seenKey = useState(itemKey), order = orderSt[0];
    if (seenKey[0] !== itemKey) { seenKey[1](itemKey); orderSt[1](itemIds); order = itemIds; }
    order = order.filter(function (id) { return byId[id]; }).concat(itemIds.filter(function (id) { return order.indexOf(id) < 0; }));
    var enabled = function (id) { return byId[id] && !byId[id].disabled; };
    var firstOn = order.filter(enabled)[0];
    var ctrl = p.value !== undefined, st = useState(p.defaultValue !== undefined ? p.defaultValue : (firstOn != null ? firstOn : null)), val = ctrl ? p.value : st[0];
    var active = val != null ? byId[val] : null;
    var onValue = p.onValueChange || p.onChange;
    var reorderable = p.reorderable != null ? !!p.reorderable : !!p.onOrderChange;
    var theme = p.theme || (ctx && ctx.theme) || (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'day');
    var surface = p.surface || (ctx ? 'software' : 'landscape');
    var pal = surface === 'software' ? theme + '-software' : theme;
    var cn = p.classNames || {}, uid = useId().replace(/:/g, '');
    var tid = function (id) { return uid + 't-' + String(id).replace(/[^A-Za-z0-9_-]/g, '_'); }, pid = uid + 'panel';
    var G = { h: p.height || TAB_GEO.h, R: p.radius != null ? p.radius : TAB_GEO.radius, r: TAB_GEO.tab, f: TAB_GEO.fillet };
    var inset = G.R + G.f;

    var rootRef = useRef(null), shapeRef = useRef(null), rimRef = useRef(null), rimPath = useRef(null), panelRef = useRef(null), measureRef = useRef(null);
    var tabEls = useRef({}), btnEls = useRef({}), lefts = useRef({}), flipKey = useRef(order.join('\u0001'));
    var A = useRef(null); if (!A.current) A.current = { raf: 0, last: 0, init: false, a: { x: 0, v: 0, t: 0 }, b: { x: 0, v: 0, t: 0 }, h: { x: 0, v: 0, t: 0 }, live: false };
    var D = useRef(null), suppress = useRef(false), latest = useRef({});
    latest.current = { val: val, G: G, inset: inset, active: !!active, fill: !!p.fill };
    var reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function pick(id) { if (!enabled(id)) return; if (!ctrl) st[1](id); if (onValue && id !== val) onValue(id); }
    function draw() {
      var root = rootRef.current, s = A.current, L = latest.current, g = L.G; if (!root) return;
      /* fill: the root takes its container's height (CSS) and the panel fills it below the rail. */
      var W = root.clientWidth, Ht = L.fill ? Math.max(root.clientHeight, g.h + 2 * g.R) : g.h + Math.max(s.h.x, 2 * g.R);
      if (!L.fill) root.style.height = Ht + 'px';
      if (panelRef.current) panelRef.current.style.height = Math.max(0, L.fill ? Ht - g.h : s.h.x) + 'px';
      var d = tabsPath(W, Ht, g.h, g.R, g.r, g.f, s.live ? s.a.x : null, s.b.x);
      if (shapeRef.current) shapeRef.current.style.clipPath = "path('" + d + "')";
      if (rimRef.current) { rimRef.current.setAttribute('viewBox', '0 0 ' + W + ' ' + Ht); rimRef.current.style.width = W + 'px'; rimRef.current.style.height = Ht + 'px'; }
      if (rimPath.current) rimPath.current.setAttribute('d', d);
    }
    function targets() {
      var root = rootRef.current, s = A.current, L = latest.current, g = L.G; if (!root) return false;
      var W = root.clientWidth, el = L.active ? tabEls.current[L.val] : null, moved = false;
      if (el) {
        var rr = root.getBoundingClientRect(), er = el.getBoundingClientRect();
        var lo = L.inset, hi = W - L.inset;
        var ta = Math.max(lo, Math.min(er.left - rr.left, hi - 2 * g.r)), tb = Math.min(hi, Math.max(er.right - rr.left, ta + 2 * g.r));
        moved = Math.abs(ta - s.a.t) > 0.1 || Math.abs(tb - s.b.t) > 0.1;
        if (!s.live) { s.a.x = ta; s.b.x = tb; s.a.v = s.b.v = 0; }
        s.a.t = ta; s.b.t = tb; s.live = true;
      } else s.live = false;
      var th = measureRef.current ? measureRef.current.offsetHeight : 0;
      if (Math.abs(th - s.h.t) > 0.1) moved = true;
      s.h.t = th;
      return moved;
    }
    function snap() { var s = A.current; ['a', 'b', 'h'].forEach(function (k) { s[k].x = s[k].t; s[k].v = 0; }); }
    function frame(now) {
      var s = A.current; s.raf = 0;
      var moved = targets();
      if (!s.init || reduce) { snap(); s.init = true; }
      else {
        var dt = Math.min(0.032, s.last ? (now - s.last) / 1000 : 1 / 60), steps = 4, dir = (s.a.t - s.a.x) + (s.b.t - s.b.x);
        var lead = dir >= 0 ? s.b : s.a, trail = dir >= 0 ? s.a : s.b;
        for (var i = 0; i < steps; i++) { tabSpring(lead, TAB_GLIDE, dt / steps); tabSpring(trail, TAB_TRAIL, dt / steps); tabSpring(s.h, TAB_BODY, dt / steps); }
        if (s.b.x < s.a.x + 2 * latest.current.G.r) s.b.x = s.a.x + 2 * latest.current.G.r;
      }
      s.last = now;
      draw();
      var settled = ['a', 'b', 'h'].every(function (k) { return Math.abs(s[k].x - s[k].t) < 0.05 && Math.abs(s[k].v) < 0.05; });
      if (settled) snap();
      if (!settled || moved || (D.current && D.current.on)) s.raf = requestAnimationFrame(frame); else { s.last = 0; draw(); }
    }
    function kick() { var s = A.current; if (!s.raf && typeof requestAnimationFrame !== 'undefined') s.raf = requestAnimationFrame(frame); }

    /* First paint is drawn synchronously, so the shape never flashes in. Every render after that kicks the loop. */
    (R.useLayoutEffect || R.useEffect)(function () {
      var key = order.join('\u0001'), reflow = key !== flipKey.current; flipKey.current = key;
      order.forEach(function (id) {
        var el = tabEls.current[id]; if (!el) return;
        var L = el.offsetLeft, P = lefts.current[id], dragging = D.current && D.current.on && D.current.id === id;
        if (reflow && !reduce && !dragging && P != null && P !== L) {
          el.style.transition = 'none'; el.style.transform = 'translateX(' + (P - L) + 'px)'; el.getBoundingClientRect();
          el.style.transition = 'transform ' + TAB_SWAP_MS + 'ms ' + TAB_EASE; el.style.transform = '';
        }
        lefts.current[id] = L;
      });
      if (D.current && D.current.on) { place(); D.current.pending = false; }
      if (!A.current.init) frame(typeof performance !== 'undefined' ? performance.now() : 0); else kick();
    });
    R.useEffect(function () {
      if (typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(function () { kick(); });
      if (rootRef.current) ro.observe(rootRef.current);
      if (measureRef.current) ro.observe(measureRef.current);
      return function () { ro.disconnect(); var s = A.current; if (s.raf) cancelAnimationFrame(s.raf); s.raf = 0; };
    }, []);
    /* The active tab was closed: move to its nearest neighbour in the old order, right first, then left. */
    var prevOrder = useRef(order);
    R.useEffect(function () {
      if (val != null && !byId[val]) {
        var old = prevOrder.current, i = old.indexOf(val), next = null, k;
        for (k = i + 1; k < old.length && next == null; k++) if (enabled(old[k])) next = old[k];
        for (k = i - 1; k >= 0 && next == null; k--) if (enabled(old[k])) next = old[k];
        if (next == null) next = firstOn != null ? firstOn : null;
        if (!ctrl) st[1](next);
        if (onValue) onValue(next);
      }
      prevOrder.current = order;
    });

    /* Reorder: drag past a neighbour's centre to swap; the others glide to their new slots (FLIP), the dropped tab settles, then onOrderChange fires once. */
    function place() {
      var d = D.current, el = d && tabEls.current[d.id]; if (!el) return;
      var rail = el.parentNode, max = rail ? rail.clientWidth - d.w : Infinity;
      d.dx = Math.max(-d.left0, Math.min(max - d.left0, d.dx));
      el.style.transition = 'none'; el.style.transform = 'translateX(' + (d.left0 + d.dx - el.offsetLeft) + 'px)';
    }
    function emitOrder(o) { if (p.onOrderChange) p.onOrderChange(o.slice()); }
    function down(e, id) {
      if (!reorderable || e.button !== 0 || !byId[id] || byId[id].disabled) return;
      if (e.target.closest && e.target.closest('.ob-tabs__close')) return;
      var el = tabEls.current[id];
      D.current = { id: id, pid: e.pointerId, x0: e.clientX, dx: 0, left0: el.offsetLeft, w: el.offsetWidth, on: false, pending: false, order: order.slice(), start: order.join('\u0001') };
    }
    function move(e) {
      var d = D.current; if (!d || e.pointerId !== d.pid) return;
      d.dx = e.clientX - d.x0;
      if (!d.on) {
        if (Math.abs(d.dx) < 5) return;
        d.on = true;
        var el = tabEls.current[d.id]; try { el.setPointerCapture(d.pid); } catch (_) {}
        el.classList.add('is-dragging'); if (rootRef.current) rootRef.current.classList.add('is-dragging');
      }
      place();
      var o = d.order, i = o.indexOf(d.id), c = d.left0 + d.dx + d.w / 2;
      if (!d.pending) {
        var nb = tabEls.current[o[i + 1]], pb = tabEls.current[o[i - 1]], to = -1;
        if (nb && c > nb.offsetLeft + nb.offsetWidth / 2) to = i + 1;
        else if (pb && c < pb.offsetLeft + pb.offsetWidth / 2) to = i - 1;
        if (to >= 0) { o.splice(i, 1); o.splice(to, 0, d.id); d.pending = true; orderSt[1](o.slice()); }
      }
      kick();
    }
    function up(e) {
      var d = D.current; if (!d || e.pointerId !== d.pid) return;
      D.current = null;
      if (!d.on) return;
      suppress.current = true;
      var el = tabEls.current[d.id];
      if (rootRef.current) rootRef.current.classList.remove('is-dragging');
      if (el) { el.classList.remove('is-dragging'); el.style.transition = reduce ? 'none' : 'transform ' + TAB_SWAP_MS + 'ms ' + TAB_EASE; el.style.transform = ''; }
      kick();
      var changed = d.order.join('\u0001') !== d.start;
      if (changed) setTimeout(function () { emitOrder(d.order); }, reduce ? 0 : TAB_SWAP_MS);
    }
    function key(e, id) {
      var nav = order.filter(enabled), i = nav.indexOf(id), dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, to = null;
      if (dir && e.altKey && reorderable) {
        e.preventDefault();
        var o = order.slice(), j = o.indexOf(id), k = j + dir;
        if (k < 0 || k >= o.length) return;
        o.splice(j, 1); o.splice(k, 0, id); orderSt[1](o); emitOrder(o); return;
      }
      if (dir) to = nav[(i + dir + nav.length) % nav.length];
      else if (e.key === 'Home') to = nav[0];
      else if (e.key === 'End') to = nav[nav.length - 1];
      else if ((e.key === 'Delete' || e.key === 'Backspace') && p.onClose) { e.preventDefault(); p.onClose(id); return; }
      if (to == null) return;
      e.preventDefault(); pick(to);
      var b = btnEls.current[to]; if (b) b.focus();
    }

    var labelText = function (it) { return typeof it.label === 'string' ? it.label : String(it.id); };
    var tabs = order.map(function (id) {
      var it = byId[id], on = id === val, off = !!it.disabled;
      return h('div', { key: id, role: 'presentation', ref: function (el) { if (el) tabEls.current[id] = el; else delete tabEls.current[id]; },
        className: cx('ob-tabs__tab', on && 'is-active', off && 'is-disabled', cn.tab, on && cn.activeTab),
        onPointerDown: function (e) { down(e, id); }, onPointerMove: move, onPointerUp: up, onPointerCancel: up },
        h('button', { type: 'button', role: 'tab', id: tid(id), ref: function (el) { if (el) btnEls.current[id] = el; else delete btnEls.current[id]; },
          'aria-selected': on, 'aria-controls': on ? pid : undefined, 'aria-disabled': off || undefined, tabIndex: on || (val == null && id === firstOn) ? 0 : -1,
          className: 'ob-tabs__trigger', title: typeof it.label === 'string' ? it.label : undefined,
          onClick: function () { if (suppress.current) { suppress.current = false; return; } pick(id); }, onKeyDown: function (e) { key(e, id); } },
          it.icon ? h('span', { className: cx('ob-tabs__icon', cn.icon), 'aria-hidden': true }, typeof it.icon === 'string' ? h(Icon, { name: it.icon }) : it.icon) : null,
          h('span', { className: cx('ob-tabs__label', cn.label) }, it.label)),
        p.onClose ? h('button', { type: 'button', tabIndex: -1, className: cx('ob-tabs__close', cn.close), 'aria-label': 'Close ' + labelText(it),
          onClick: function (e) { e.stopPropagation(); p.onClose(id); } }, h(Icon, { name: 'close', size: 12 })) : null);
    });
    return h('div', { ref: rootRef, className: cx('ob-tabs', 'ob-tabs--' + pal, reorderable && 'is-reorderable', p.fill && 'ob-tabs--fill', p.align === 'end' && 'ob-tabs--end', p.className, cn.root), 'data-surface': pal,
      style: Object.assign({ '--ob-tabs-h': G.h + 'px', '--ob-tabs-inset': inset + 'px' }, p.style) },
      h('div', { ref: shapeRef, className: 'ob-tabs__shape', 'aria-hidden': true }),
      h('svg', { ref: rimRef, className: 'ob-tabs__rim', 'aria-hidden': true },
        h('defs', null, h('linearGradient', { id: uid + 'rim', x1: 0, y1: 0, x2: 1, y2: 1 },
          h('stop', { offset: 0, style: { stopColor: 'var(--color-blue-steel)' } }),
          h('stop', { offset: 0.5, style: { stopColor: 'var(--color-graphite)' } }),
          h('stop', { offset: 1, style: { stopColor: 'var(--color-blue-steel)' } }))),
        h('path', { ref: rimPath, fill: 'none', stroke: 'url(#' + uid + 'rim)', strokeWidth: p.rim != null ? p.rim : 1, opacity: p.rimOpacity != null ? p.rimOpacity : 0.4 })),
      h('div', { role: 'tablist', 'aria-label': p.ariaLabel || p.label || 'Tabs', 'aria-orientation': 'horizontal', className: cx('ob-tabs__rail', cn.rail) }, tabs),
      h('div', { ref: panelRef, className: 'ob-tabs__panel', style: { top: G.h } },
        h('div', { ref: measureRef, className: 'ob-tabs__measure' },
          active ? h('div', { key: val, role: 'tabpanel', id: pid, 'aria-labelledby': tid(val), tabIndex: 0, className: cx('ob-tabs__content', cn.content) }, active.content) : null)));
  }
  function NavList(p) {
    return h('nav', { 'aria-label': p.label }, h('ul', { className: 'ob-nav' }, (p.items || []).map(function (it) {
      var on = it.value === p.value;
      return h('li', { key: it.value }, h('a', { href: it.href || '#', className: cx('ob-nav__row', on && 'is-active'), 'aria-current': on ? 'page' : undefined, onClick: p.onChange ? function (e) { e.preventDefault(); p.onChange(it.value); } : undefined },
        h('span', { className: 'ob-nav__icon' }, it.icon ? h(Icon, { name: it.icon }) : null), h('span', { className: 'ob-grow' }, it.label), h('span', { className: 'ob-nav__trail ob-mono' }, it.count != null ? it.count : null)));
    })));
  }
  function Menu(p) {
    return h('div', { role: 'menu', 'aria-label': p.label, className: 'ob-panel ob-menu' }, (p.items || []).map(function (it, i) {
      return h('button', { key: i, type: 'button', role: 'menuitem', className: cx('ob-menu__item', it.separator && 'has-sep'), onClick: it.onSelect },
        h('span', { className: 'ob-grow' }, it.label), it.shortcut ? h('span', { className: 'ob-mono' }, it.shortcut) : it.chevron ? h(Icon, { name: 'chevron-right' }) : null);
    }));
  }
  function Pagination(p) {
    var page = p.page || 1, pages = p.pages || 1;
    var nums = []; for (var i = 1; i <= Math.min(pages, p.maxShown || 5); i++) nums.push(i);
    function go(n) { if (n >= 1 && n <= pages && p.onChange) p.onChange(n); }
    return h('nav', { 'aria-label': 'Pagination', className: 'ob-stack' },
      h('div', { className: 'ob-row' },
        h(Button, { variant: 'secondary', disabled: page <= 1, onClick: function () { go(page - 1); } }, 'Previous'),
        nums.map(function (n) { return h(Button, { key: n, variant: n === page ? 'primary' : 'ghost', 'aria-current': n === page ? 'page' : undefined, onClick: function () { go(n); } }, String(n)); }),
        h(Button, { variant: 'secondary', disabled: page >= pages, onClick: function () { go(page + 1); } }, 'Next')),
      p.summary ? h('div', { className: 'ob-mono' }, p.summary) : null);
  }
  function Avatar(p) {
    var initials = p.initials || (p.name || '').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    return h('span', { className: cx('ob-avatar', 'ob-avatar--' + (p.tone || 'neutral')), role: 'img', 'aria-label': p.name || initials, title: p.name }, initials);
  }
  function KeyValue(p) {
    return h('dl', { className: 'ob-kv' }, (p.items || []).map(function (it, i) {
      return h('div', { key: i, className: 'ob-kv__row' }, h('dt', null, it.label), h('dd', { className: 'ob-mono' }, it.value));
    }));
  }
  function Table(p) {
    var cols = p.columns || [];
    return h('div', { className: 'ob-tablewrap' }, h('table', { className: 'ob-table' },
      p.caption ? h('caption', { className: 'ob-sr' }, p.caption) : null,
      h('thead', null, h('tr', null, cols.map(function (c) { return h('th', { key: c.key, scope: 'col', style: { width: c.width, textAlign: c.align }, className: c.mono ? 'ob-mono' : null }, c.label); }))),
      h('tbody', null, (p.rows || []).map(function (r, i) {
        return h('tr', { key: r.id || i }, cols.map(function (c) { var v = c.render ? c.render(r) : r[c.key]; return h('td', { key: c.key, style: { textAlign: c.align }, className: c.mono ? 'ob-mono' : null }, v); }));
      }))));
  }
  function AccordionItem(p) {
    var st = useState(!!p.item.defaultOpen), open = st[0], id = useId();
    return h('div', { className: 'ob-acc__item' },
      h('button', { type: 'button', className: 'ob-acc__trigger', 'aria-expanded': open, 'aria-controls': id, onClick: function () { st[1](!open); } }, h('span', { className: 'ob-grow' }, p.item.title), h(Icon, { name: 'chevron-down', className: open ? 'is-flipped' : null })),
      open ? h('div', { id: id, className: 'ob-hint ob-acc__body' }, p.item.content) : null);
  }
  function Accordion(p) {
    return h('div', { className: 'ob-acc' }, (p.items || []).map(function (it, i) { return h(AccordionItem, { key: i, item: it }); }));
  }
  function Link(p) { var o = rest(p, ['className']); return h('a', Object.assign({}, o, { className: cx('ob-link', p.className) })); }
  function Kbd(p) { return h('kbd', { className: 'ob-kbd' }, p.children); }

  /* ---------- Feedback & overlays ---------- */
  function Notice(p) {
    return h('div', { className: 'ob-stack' },
      h('div', { className: 'ob-notice', role: p.role || 'alert' }, h(Icon, { name: 'warning' }), h('div', { className: 'ob-stack' }, h('div', { className: 'ob-strong' }, p.title), p.children ? h('div', null, p.children) : null)),
      p.action ? h('div', { className: 'ob-row' }, p.action) : null);
  }
  function Toast(p) {
    return h('div', { className: 'ob-panel ob-toast', role: 'status', 'aria-live': 'polite' },
      h(Icon, { name: p.icon || 'check' }), h('div', { className: 'ob-stack ob-grow' }, h('div', { className: 'ob-label' }, p.title), p.children ? h('div', { className: 'ob-hint' }, p.children) : null),
      p.actionLabel ? h('button', { type: 'button', className: 'ob-link ob-linkbtn', onClick: p.onAction }, p.actionLabel) : null);
  }
  function Progress(p) {
    var v = Math.max(0, Math.min(100, p.value || 0));
    return h('div', { className: 'ob-stack' },
      h('div', { className: 'ob-row' }, h('span', { className: 'ob-text ob-grow' }, p.label), h('span', { className: 'ob-mono' }, Math.round(v) + '%')),
      h('div', { className: 'ob-progress', role: 'progressbar', 'aria-label': p.label, 'aria-valuenow': v, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: { width: v + '%' } })),
      p.hint ? h('div', { className: 'ob-hint' }, p.hint) : null);
  }
  function Spinner(p) {
    return h('div', { className: 'ob-row', role: 'status' }, h(Icon, { name: 'spinner', className: 'ob-spin' }), p.label ? h('span', { className: 'ob-text' }, p.label) : h('span', { className: 'ob-sr' }, 'Loading'));
  }
  function Skeleton(p) {
    var lines = p.lines || [100, 75, 45];
    return h('div', { className: 'ob-skel', 'aria-hidden': true }, lines.map(function (w, i) { return h('div', { key: i, style: { width: w + '%' } }); }));
  }
  function EmptyState(p) {
    return h('div', { className: 'ob-empty' }, h('div', { className: 'ob-h' }, p.title), p.children ? h('div', { className: 'ob-hint' }, p.children) : null, p.action ? h('div', { className: 'ob-row' }, p.action) : null);
  }
  function Tooltip(p) {
    var st = useState(!!p.defaultOpen), id = useId(), open = st[0];
    var child = p.children ? R.cloneElement(p.children, { 'aria-describedby': id, onMouseEnter: function () { st[1](true); }, onMouseLeave: function () { st[1](!!p.defaultOpen); }, onFocus: function () { st[1](true); }, onBlur: function () { st[1](!!p.defaultOpen); } }) : null;
    return h('span', { className: 'ob-tipwrap' }, child, h('span', { role: 'tooltip', id: id, className: 'ob-tooltip', hidden: !open }, p.content));
  }
  function Popover(p) {
    return h('div', { className: 'ob-panel ob-popover', role: 'dialog', 'aria-label': p.title, onKeyDown: function (e) { if (e.key === 'Escape' && p.onClose) p.onClose(); } },
      h('div', { className: 'ob-strong' }, p.title), p.children ? h('div', { className: 'ob-hint' }, p.children) : null, p.action ? h('div', { className: 'ob-row' }, p.action) : null);
  }
  function Dialog(p) {
    var id = useId();
    return h('div', { className: 'ob-panel ob-dialog', role: p.role || 'alertdialog', 'aria-modal': p.modal ? true : undefined, 'aria-labelledby': id + 't', 'aria-describedby': id + 'd', onKeyDown: function (e) { if (e.key === 'Escape' && p.onClose) p.onClose(); } },
      h('div', { className: 'ob-row' }, h('h2', { id: id + 't', className: 'ob-h ob-grow' }, p.title), p.onClose ? h(IconButton, { icon: 'close', label: 'Close', className: 'ob-iconbtn--bare', onClick: p.onClose }) : null),
      p.children ? h('div', { id: id + 'd', className: 'ob-hint' }, p.children) : null,
      p.actions ? h('div', { className: 'ob-row ob-end' }, p.actions) : null);
  }
  function Drawer(p) {
    var id = useId();
    return h('aside', { className: 'ob-drawer', role: 'dialog', 'aria-labelledby': id, onKeyDown: function (e) { if (e.key === 'Escape' && p.onClose) p.onClose(); } },
      h('div', { className: 'ob-row' }, h('h2', { id: id, className: 'ob-h ob-grow' }, p.title), p.onClose ? h(IconButton, { icon: 'close', label: 'Close', className: 'ob-iconbtn--bare', onClick: p.onClose }) : null),
      p.children);
  }
  function CodeWell(p) {
    return h('pre', { className: 'ob-code' }, (p.lines || []).map(function (l, i) {
      var o = typeof l === 'string' ? { text: l } : l;
      return h('code', { key: i, className: o.tone === 'agent' ? 'is-agent' : null }, o.text);
    }));
  }
  function CommandMenu(p) {
    var st = useState(''), q = st[0], act = useState(0), id = useId();
    var items = (p.items || []).filter(function (it) { return it.label.toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    function run(it) { it && it.onSelect && it.onSelect(); }
    return h('div', { className: 'ob-panel ob-cmd', role: 'dialog', 'aria-label': p.label || 'Command menu' },
      h('div', { className: 'ob-cmd__search' }, h(Icon, { name: 'search' }),
        h('input', { role: 'combobox', 'aria-expanded': true, 'aria-controls': id, 'aria-activedescendant': items[act[0]] ? id + act[0] : undefined, placeholder: p.placeholder || 'Search…', value: q, autoFocus: p.autoFocus,
          onChange: function (e) { st[1](e.target.value); act[1](0); },
          onKeyDown: function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); act[1](Math.min(act[0] + 1, items.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); act[1](Math.max(act[0] - 1, 0)); }
            else if (e.key === 'Enter') { e.preventDefault(); run(items[act[0]]); }
            else if (e.key === 'Escape' && p.onClose) p.onClose();
          } }), h('span', { className: 'ob-mono' }, 'ESC')),
      h('ul', { id: id, role: 'listbox', className: 'ob-cmd__list' }, items.map(function (it, i) {
        return h('li', { key: it.label, id: id + i, role: 'option', 'aria-selected': i === act[0], className: cx('ob-cmd__item', i === act[0] && 'is-active'), onMouseEnter: function () { act[1](i); }, onClick: function () { run(it); } },
          h('span', { className: 'ob-cmd__icon' }, h(Icon, { name: it.icon || 'chevron-right' })), h('span', { className: 'ob-grow' }, it.label), h('span', { className: 'ob-mono ob-cmd__key' }, it.shortcut));
      })));
  }

  /* ---------- Brand ---------- */
  var CRESCENT = 'M 17.5,43.5 C 34,26 57,17 80,17 C 128,16.5 168,55 168.5,100 C 169,147 132,181 89,187 C 74,189 61,186 49,182 C 61,185.5 74,187 88,185 C 128,179 158.5,143 160,102 C 161.5,59 127,22 82,19 C 57,17 34,29 17.5,43.5 Z';
  function Mark(p) { return h('svg', { className: cx('ob-mark', p.className), viewBox: '0 0 203 203', width: p.size, height: p.size, 'aria-hidden': true }, h('path', { d: CRESCENT })); }
  function Logo(p) {
    var v = p.variant || 'lockup';
    if (v === 'mark') return h('span', { role: 'img', 'aria-label': 'Oblivion', className: 'ob-logo' }, h(Mark, { size: p.size || 48 }));
    if (v === 'wordmark') return h('span', { className: 'ob-logo ob-wordmark' }, 'Oblivion');
    return h('span', { role: 'img', 'aria-label': 'Oblivion', className: 'ob-logo ob-lockup' }, h('span', { className: 'ob-wordmark', 'aria-hidden': true }, 'Oblivion'), h(Mark, { size: 48, className: 'ob-mark--tilt' }));
  }

  /* ---------- Pipeline map: shape says who acts, outline says state ---------- */
  var NODE_GLYPHS = {
    sparkle: [['path', { d: 'M6 0.9C6.45 3.7 8.3 5.55 11.1 6C8.3 6.45 6.45 8.3 6 11.1C5.55 8.3 3.7 6.45 0.9 6C3.7 5.55 5.55 3.7 6 0.9Z' }]],
    person: [['circle', { cx: 6, cy: 4, r: 2.2 }], ['path', { d: 'M2 10.5c.6-2 2.1-3 4-3s3.4 1 4 3' }]],
    handshake: [['path', { d: 'M0.8 5.2L3 3.2l2.4 1 1.4-1 2.4.8 2 2' }], ['path', { d: 'M2.6 7.2l2 1.9c.4.4 1 .4 1.4 0l3-2.9M5.4 4.2L3.9 5.6c-.3.3-.3.8 0 1.1.3.3.8.3 1.1 0l1.3-1.2' }]],
    database: [['ellipse', { cx: 6, cy: 2.8, rx: 4, ry: 1.6 }], ['path', { d: 'M2 2.8v6.4c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6V2.8M2 6c0 .9 1.8 1.6 4 1.6s4-.7 4-1.6' }]],
    document: [['path', { d: 'M3 1.5h4l2.5 2.5v6.5H3z' }], ['path', { d: 'M7 1.5V4h2.5M4.6 6.4h3M4.6 8.4h2' }]],
    branch: [['path', { d: 'M1 6h3.5l3-3H10.5M4.5 6l3 3H10.5M9.2 1.6L10.6 3 9.2 4.4M9.2 7.6L10.6 9 9.2 10.4' }]]
  };
  var NODE_KIND_GLYPH = { automatic: 'sparkle', you: 'person', customer: 'handshake', data: 'database', artifact: 'document', branch: 'branch' };
  var NODE_STATE_WORD = { idle: 'Not reached yet', live: 'Working now', needs: 'Needs you', done: 'Done', held: 'Held', returns: 'Returns' };

  function NodeGlyph(p) {
    return h('svg', { className: 'ob-node__glyph', width: 14, height: 14, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      NODE_GLYPHS[p.name].map(function (x, i) { return h(x[0], Object.assign({ key: i }, x[1])); }));
  }
  /**
   * PipelineNode — one node on the map. The kind is the shape (who acts); the state is the outline (what is happening).
   * Only you, customer, data and artifact nodes are clickable and show ↗. Automatic and branch never react.
   */
  function PipelineNode(p) {
    var kind = p.kind || 'automatic', state = p.state || 'idle', glyph = NODE_KIND_GLYPH[kind];
    var clickable = ['you', 'customer', 'data', 'artifact'].indexOf(kind) >= 0 && !!p.onOpen;
    var body = [
      h(NodeGlyph, { key: 'g', name: glyph }),
      h('span', { key: 't', className: 'ob-node__text' },
        h('span', { className: 'ob-node__title' }, p.title),
        h('span', { className: 'ob-node__meta' }, p.meta || NODE_STATE_WORD[state])),
      clickable ? h('span', { key: 'a', className: 'ob-node__arrow', 'aria-hidden': true }, '↗') : null
    ];
    var cls = cx('ob-node', 'ob-node--' + kind, 'is-' + state, clickable && 'is-clickable', p.className);
    if (kind === 'branch') return h('div', { className: cls, role: 'group', 'aria-label': p.title }, h('span', { className: 'ob-node__diamond', 'aria-hidden': true }), h('span', { className: 'ob-node__text ob-node__text--branch' }, body[1].props.children));
    if (!clickable) return h('div', { className: cls, 'aria-label': p.title + ', ' + (p.meta || NODE_STATE_WORD[state]), role: 'group' }, body);
    return h('button', { type: 'button', className: cls, onClick: p.onOpen, 'aria-label': p.title + ', ' + (p.meta || NODE_STATE_WORD[state]) + ', opens a page' }, body);
  }

  /* ---------- Profile: one avatar control opens the menu; Profile opens the panel ---------- */
  function ProfileMenu(p) {
    var st = useState(!!p.defaultOpen), open = st[0], id = useId();
    var lang = p.language || 'EN';
    function pick(v) { p.onLanguage && p.onLanguage(v); }
    return h('div', { className: cx('ob-profile', p.placement === 'up' && 'is-up') },
      h('button', { type: 'button', className: 'ob-avatar ob-avatar--ring', 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': id, 'aria-label': 'Account menu, ' + p.name, onClick: function () { st[1](!open); } }, p.initials || 'AO'),
      open ? h('div', { id: id, role: 'menu', className: 'ob-panel ob-profile__menu', onKeyDown: function (e) { if (e.key === 'Escape') st[1](false); } },
        h('div', { className: 'ob-profile__head' },
          h('span', { className: 'ob-avatar ob-avatar--sm', 'aria-hidden': true }, p.initials || 'AO'),
          h('span', { className: 'ob-stack', style: { gap: 1 } },
            h('span', { className: 'ob-label' }, p.name),
            h('span', { className: 'ob-muted ob-mono' }, p.email))),
        h('button', { type: 'button', role: 'menuitem', className: 'ob-menu__item', onClick: p.onProfile }, h(NodeGlyph, { name: 'person' }), h('span', { className: 'ob-grow' }, 'Profile')),
        h('div', { className: 'ob-menu__item ob-menu__item--row', role: 'none' },
          h('span', { className: 'ob-grow' }, 'Language'),
          h(SegmentedControl, { label: 'Language', value: lang, onChange: pick, options: [{ value: 'ES', label: 'ES' }, { value: 'EN', label: 'EN' }] })),
        h('button', { type: 'button', role: 'menuitem', className: 'ob-menu__item has-sep', onClick: p.onSignOut }, h(Icon, { name: 'close' }), h('span', { className: 'ob-grow' }, 'Sign out'))) : null);
  }

  /* Profile panel: change email, change password, authenticator. Errors and confirmations stated in words. */
  function ProfilePanel(p) {
    var mismatch = p.mismatch, wrong = p.wrongCurrent;
    return h('div', { className: 'ob-panel ob-profilepanel' },
      h('div', { className: 'ob-row' }, h('span', { className: 'ob-avatar ob-avatar--sm', 'aria-hidden': true }, p.initials || 'AO'), h('h2', { className: 'ob-h ob-grow' }, 'Profile'), h(IconButton, { icon: 'close', label: 'Close profile', className: 'ob-iconbtn--bare', onClick: p.onClose })),
      h('section', { className: 'ob-stack' },
        h('div', { className: 'ob-label' }, 'Email'),
        p.pendingEmail ? h(Notice, { role: 'status', title: 'Check your inbox' }, 'We sent a link to ' + p.pendingEmail + '. Open it to finish. Until then you sign in with ' + p.email + '.') : null,
        h('div', { className: 'ob-row', style: { alignItems: 'flex-end' } }, h(TextField, { label: 'New email', placeholder: 'name@oblivion.mx', width: 260 }), h(Button, { variant: 'secondary' }, 'Send confirmation link')),
        h('div', { className: 'ob-hint' }, 'We send a link to the new address. Your email changes once you open it.')),
      h('section', { className: 'ob-stack' },
        h('div', { className: 'ob-label' }, 'Password'),
        h('div', { className: 'ob-hint' }, 'At least 12 characters. Your current password confirms it is you.'),
        h(TextField, { label: 'Current password', type: 'password', error: wrong ? 'Your current password is wrong.' : undefined, width: 260 }),
        h(TextField, { label: 'New password', type: 'password', width: 260 }),
        h(TextField, { label: 'Repeat new password', type: 'password', error: mismatch ? 'The new passwords don’t match.' : undefined, width: 260 }),
        h('div', null, h(Button, { variant: 'primary' }, 'Change password')),
        p.passwordChanged ? h(Badge, { tone: 'verified' }, 'Password changed') : null),
      h('section', { className: 'ob-row' },
        h('span', { className: 'ob-label ob-grow' }, 'Authenticator'),
        h(Badge, { tone: 'verified' }, 'On'),
        h('span', { className: 'ob-hint' }, 'Codes from your authenticator app. Lost your phone? A platform admin resets the authenticator for you.')));
  }

  /* Liquid glass: floating chrome is the only glass over scrolling content; cards get the signal wash. */
  function GlassPanel(p) {
    return h('div', { className: cx('ob-glass', 'ob-glass--' + (p.variant || 'card'), p.className), style: p.style }, p.children);
  }


  /* ---------- Morph shell: the Oblivion page frame ----------
     One landscape panel cut around pockets. Two live in the corners, the header (wordmark) top-left and the footer (Sakura)
     bottom-right; two more can open on the sides, left and right, for features that come later. Every pocket can be switched
     off. The margin is the ground (void by night, canvas by day) and flows into each pocket; the panel is ONE clipped shape,
     so the pockets are true holes, and a rim traces the same outline. Every size comes from the geometry below, and
     morphGeometry is pure, so the shell can be tested and ported without rendering it. */
  var MORPH_SCALES = { xs: 0.5, sm: 0.75, md: 1, lg: 1.25, xl: 1.5 };
  var MORPH_POCKETS = {
    header: { lockup: [340, 88], mark: [96, 72] },
    footer: { mark: [96, 72], compact: [176, 104], expanded: [400, 268] }
  };
  /* Side pockets, [depth into the panel, length along the edge] at scale 1: the footer's sizes turned on their side. */
  var MORPH_SIDE = { mark: [72, 96], compact: [104, 176], expanded: [268, 400] };
  /* A pocket is false (off) or one of its sizes. Side pockets default off, and sit at the middle of their edge. */
  var MORPH_LAYOUTS = {
    desktop: { margin: 11, radius: 28, header: 'mark', footer: 'compact', left: false, right: false, leftAlign: 'center', rightAlign: 'center', size: 'md' },
    tablet: { margin: 10, radius: 22, header: 'mark', footer: 'compact', left: false, right: false, leftAlign: 'center', rightAlign: 'center', size: 'sm' },
    phone: { margin: 8, radius: 18, header: 'mark', footer: 'mark', left: false, right: false, leftAlign: 'center', rightAlign: 'center', size: 'md' }
  };
  /* Where the header (logo) pocket can sit. */
  var MORPH_HEADER_POSITIONS = ['top-left', 'top-center', 'bottom-center', 'left', 'right'];
  var CRESCENT_D = 'M 17.5,43.5 C 34,26 57,17 80,17 C 128,16.5 168,55 168.5,100 C 169,147 132,181 89,187 C 74,189 61,186 49,182 C 61,185.5 74,187 88,185 C 128,179 158.5,143 160,102 C 161.5,59 127,22 82,19 C 57,17 34,29 17.5,43.5 Z';
  /* The panel outline, clockwise from the top edge. r = outer corners, pr = pocket corners. hd, ft = header and footer [w, h] or
     null; sl, sr = side pockets {w, h, y, r?} or null (w = depth, y = top of the notch, r = its own corner radius, default pr). A switched-off corner pocket is a plain corner. */
  function morphPath(PW, PH, r, pr, hd, ft, sl, sr) {
    /* The header pocket by position (hd.pos): 'top-left' is the corner notch; 'top-center' (hd.c) a tab cut down from the
       middle of the top edge; 'bottom-center' (hd.b) a tab cut up from the middle of the bottom edge. Side positions come
       in as sl / sr. A corner the header does not hold is a plain corner. */
    var c = hd && hd.c, b = hd && hd.b, x0 = (c || b) ? Math.round((PW - hd[0]) / 2 * 100) / 100 : 0, x1 = (c || b) ? x0 + hd[0] : 0;
    var tl = hd && !c && !b;
    var p = [tl ? 'M ' + (hd[0] + pr) + ' 0' : 'M ' + r + ' 0'];
    if (c) p.push('H ' + (x0 - pr), 'A ' + pr + ' ' + pr + ' 0 0 1 ' + x0 + ' ' + pr, 'V ' + (hd[1] - pr), 'A ' + pr + ' ' + pr + ' 0 0 0 ' + (x0 + pr) + ' ' + hd[1],
      'H ' + (x1 - pr), 'A ' + pr + ' ' + pr + ' 0 0 0 ' + x1 + ' ' + (hd[1] - pr), 'V ' + pr, 'A ' + pr + ' ' + pr + ' 0 0 1 ' + (x1 + pr) + ' 0');
    p.push('H ' + (PW - r), 'A ' + r + ' ' + r + ' 0 0 1 ' + PW + ' ' + r);
    var q;
    if (sr) { q = sr.r != null ? sr.r : pr; p.push('V ' + (sr.y - q), 'A ' + q + ' ' + q + ' 0 0 1 ' + (PW - q) + ' ' + sr.y, 'H ' + (PW - sr.w + q),
      'A ' + q + ' ' + q + ' 0 0 0 ' + (PW - sr.w) + ' ' + (sr.y + q), 'V ' + (sr.y + sr.h - q),
      'A ' + q + ' ' + q + ' 0 0 0 ' + (PW - sr.w + q) + ' ' + (sr.y + sr.h), 'H ' + (PW - q),
      'A ' + q + ' ' + q + ' 0 0 1 ' + PW + ' ' + (sr.y + sr.h + q)); }
    if (ft) p.push('V ' + (PH - ft[1] - pr), 'A ' + pr + ' ' + pr + ' 0 0 1 ' + (PW - pr) + ' ' + (PH - ft[1]), 'H ' + (PW - ft[0] + pr),
      'A ' + pr + ' ' + pr + ' 0 0 0 ' + (PW - ft[0]) + ' ' + (PH - ft[1] + pr), 'V ' + (PH - pr),
      'A ' + pr + ' ' + pr + ' 0 0 1 ' + (PW - ft[0] - pr) + ' ' + PH);
    else p.push('V ' + (PH - r), 'A ' + r + ' ' + r + ' 0 0 1 ' + (PW - r) + ' ' + PH);
    if (b) p.push('H ' + (x1 + pr), 'A ' + pr + ' ' + pr + ' 0 0 1 ' + x1 + ' ' + (PH - pr), 'V ' + (PH - hd[1] + pr), 'A ' + pr + ' ' + pr + ' 0 0 0 ' + (x1 - pr) + ' ' + (PH - hd[1]),
      'H ' + (x0 + pr), 'A ' + pr + ' ' + pr + ' 0 0 0 ' + x0 + ' ' + (PH - hd[1] + pr), 'V ' + (PH - pr), 'A ' + pr + ' ' + pr + ' 0 0 1 ' + (x0 - pr) + ' ' + PH);
    p.push('H ' + r, 'A ' + r + ' ' + r + ' 0 0 1 0 ' + (PH - r));
    if (sl) { q = sl.r != null ? sl.r : pr; p.push('V ' + (sl.y + sl.h + q), 'A ' + q + ' ' + q + ' 0 0 1 ' + q + ' ' + (sl.y + sl.h), 'H ' + (sl.w - q),
      'A ' + q + ' ' + q + ' 0 0 0 ' + sl.w + ' ' + (sl.y + sl.h - q), 'V ' + (sl.y + q),
      'A ' + q + ' ' + q + ' 0 0 0 ' + (sl.w - q) + ' ' + sl.y, 'H ' + q,
      'A ' + q + ' ' + q + ' 0 0 1 0 ' + (sl.y - q)); }
    if (tl) p.push('V ' + (hd[1] + pr), 'A ' + pr + ' ' + pr + ' 0 0 1 ' + pr + ' ' + hd[1], 'H ' + (hd[0] - pr),
      'A ' + pr + ' ' + pr + ' 0 0 0 ' + hd[0] + ' ' + (hd[1] - pr), 'V ' + pr, 'A ' + pr + ' ' + pr + ' 0 0 1 ' + (hd[0] + pr) + ' 0 Z');
    else p.push('V ' + r, 'A ' + r + ' ' + r + ' 0 0 1 ' + r + ' 0 Z');
    return p.join(' ');
  }
  /* Everything the shell draws, from its own size and which pockets are on.
     g = { vw, vh, margin, radius, size, swap, hover, header, footer, left, right, leftAlign, rightAlign }.
     One scale sizes every pocket and shrinks (never grows) until they all fit. A side pocket that cannot fit even at the
     smallest scale is dropped rather than overlapped. The header is fitted at its larger lockup size, so hovering never moves a side pocket. */
  function morphGeometry(g) {
    var m = g.margin, r = g.radius, PW = Math.max(g.vw - 2 * m, 1), PH = Math.max(g.vh - 2 * m, 1);
    var rest = g.header ? (MORPH_POCKETS.header[g.header] ? g.header : 'mark') : null;
    var shown = rest ? (g.swap && g.hover ? (rest === 'mark' ? 'lockup' : 'mark') : rest) : null;
    var fb = g.footer ? (MORPH_POCKETS.footer[g.footer] || MORPH_POCKETS.footer.compact) : null;
    var lb = g.left ? (MORPH_SIDE[g.left] || MORPH_SIDE.compact) : null, rb = g.right ? (MORPH_SIDE[g.right] || MORPH_SIDE.compact) : null;
    var hFit = rest ? (g.swap ? MORPH_POCKETS.header.lockup : MORPH_POCKETS.header[rest]) : null;
    var s0 = MORPH_SCALES[g.size] || 1, s = s0, lim = 1;
    var wmax = Math.max(hFit ? hFit[0] : 0, fb ? fb[0] : 0), hsum = (hFit ? hFit[1] : 0) + (fb ? fb[1] : 0);
    if (wmax) lim = Math.min(lim, (PW - 2 * r) / (wmax * s0));
    if (hsum) lim = Math.min(lim, (PH - 2 * r) / (hsum * s0));
    s = Math.max(0.25, s0 * lim);
    function place(b, align, a, z, sc) {
      var w = Math.round(b[0] * sc), len = Math.round(b[1] * sc);
      if (z - a < len) return false;
      return { w: w, h: len, y: align === 'start' ? a : align === 'end' ? z - len : Math.round((a + z - len) / 2) };
    }
    /* The free stretch of each side edge starts below the header (left) or ends above the footer (right), a fillet clear of it. */
    function sides(sc) {
      var pr = Math.round(r * sc), gap = 2 * pr, out = { left: null, right: null };
      if (lb) { out.left = place(lb, g.leftAlign, hFit ? Math.round(hFit[1] * sc) + gap : r + pr, PH - r - pr, sc); if (!out.left) return false; }
      if (rb) { out.right = place(rb, g.rightAlign, r + pr, fb ? PH - Math.round(fb[1] * sc) - gap : PH - r - pr, sc); if (!out.right) return false; }
      if (out.left && out.right && out.left.w + out.right.w > PW - 4 * pr) return false;
      if (out.left && out.left.w > PW - 4 * pr) return false;
      if (out.right && out.right.w > PW - 4 * pr) return false;
      return out;
    }
    var sp = { left: null, right: null };
    if (lb || rb) {
      var t = s, got = false;
      while (t >= 0.25) { got = sides(t); if (got) break; t = t * 0.96; }
      if (got) { s = Math.min(s, t); sp = got; }
    }
    var pr = Math.round(r * s), hb = shown ? MORPH_POCKETS.header[shown] : null;
    /* One height for the header in both modes (the taller of mark and lockup when it can swap), so the mark ⇄ lockup
       morph only changes the pocket's width: the logo never grows, and nothing below the header moves. */
    var hH = rest ? Math.round((g.swap ? Math.max(MORPH_POCKETS.header.mark[1], MORPH_POCKETS.header.lockup[1]) : MORPH_POCKETS.header[rest][1]) * s) : 0;
    var hd = hb ? [Math.round(hb[0] * s), hH] : null;
    var pos = MORPH_HEADER_POSITIONS.indexOf(g.headerPosition) >= 0 ? g.headerPosition : 'top-left';
    if (hd) { hd.pos = pos; if (pos === 'top-center') hd.c = true; if (pos === 'bottom-center') hd.b = true; }
    var ft = fb ? [Math.round(fb[0] * s), Math.round(fb[1] * s)] : null;
    /* On a side, the header is that edge's notch (centred along it) and takes the place of the side pocket there. */
    if (hd && (pos === 'left' || pos === 'right')) sp[pos] = { w: hd[0], h: hd[1], y: Math.round((PH - hd[1]) / 2), header: true };
    var G = { margin: m, radius: r, PW: PW, PH: PH, scale: s, pocketRadius: pr, rest: rest, shown: shown, header: hd, headerPos: pos, footer: ft, left: sp.left, right: sp.right };
    G.repath = function () { return morphPath(G.PW, G.PH, G.radius, G.pocketRadius, G.header && (G.header.pos === 'left' || G.header.pos === 'right') ? null : G.header, G.footer, G.left, G.right); };
    G.path = G.repath();
    return G;
  }
  /* ---------- The dock and its sidebar drawer ----------
     The dock is a pocket notched into the left or right edge that holds the space icons. Hover an icon and that space's
     sidebar opens; click it and the sidebar stays; pin it (the sidebar's pin, or Cmd/Ctrl+\) and it settles.
     Two expansions:
       'glass' (default): liquid glass INSIDE the panel, wall to wall on the dock's side. It lives in the panel's clipped
               layer, so the panel's own cut keeps every pocket (header, dock, footer) as a hole on top of it. Pinned, the
               header pocket widens to the sidebar's width and shows the lockup, and the sidebar sits beneath it.
       'crack': the dock's own pocket widens and deepens into the sidebar, which sits on the ground inside the cut.
     The dock's size comes from its icons (iconSize x count + gaps + padding), so its cut always fits them. */
  var DOCK_DEFAULTS = { edge: 'left', align: 'start', iconSize: 32, gap: 4, padding: 7 };
  var SIDEBAR_DEFAULTS = { expansion: 'glass', width: 232, height: 420, openDelay: 80, closeDelay: 260 };
  /* Stroke glyphs for the dock, on a 24 grid at 1.6 stroke. An item's `icon` may be one of these names, any node, or
     omitted: the label is then matched to a glyph by keyword, and anything unknown gets a dot. */
  var DOCK_GLYPHS = {
    home: ['M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z'],
    threads: ['M20 12a7.5 7.5 0 0 1-11.1 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12z'],
    history: ['M4 12a8 8 0 1 0 2.4-5.7', 'M4 4v4h4', 'M12 8v4.5l3 2'],
    library: ['M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z', 'M4 15l4.5-4.5 4 4 2.5-2.5L20 17'],
    agents: ['M12 3.5l1.9 5 5.1 1.9-5.1 1.9-1.9 5-1.9-5L5 10.4l5.1-1.9z', 'M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z'],
    apps: ['M4 4h6.5v6.5H4z', 'M13.5 4H20v6.5h-6.5z', 'M4 13.5h6.5V20H4z', 'M13.5 13.5H20V20h-6.5z'],
    data: ['M5 6c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5-3.1 2.5-7 2.5S5 7.4 5 6z', 'M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6', 'M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5'],
    settings: ['M4 7h10M18 7h2M4 17h4M12 17h8', 'M14 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0', 'M8 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0'],
    dot: ['M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0']
  };
  var DOCK_KEYWORDS = [['home', /home|start|overview/], ['threads', /thread|chat|message|inbox/], ['history', /histor|recent|activity/],
    ['library', /librar|media|asset|image|gallery|screen|display/], ['agents', /agent|\bai\b|assist|automat/], ['apps', /app|tool|integrat/],
    ['data', /data|base|table|metric|report|doc|file/], ['settings', /setting|config|prefer|admin/]];
  function dockGlyph(icon, label) {
    if (icon != null && typeof icon !== 'string') return icon;
    var name = icon && DOCK_GLYPHS[icon] ? icon : (DOCK_KEYWORDS.filter(function (k) { return k[1].test(String(label || '').toLowerCase()); })[0] || ['dot'])[0];
    return h('svg', { viewBox: '0 0 24 24', width: 16, height: 16, 'aria-hidden': true, className: 'ob-morph__glyph' },
      DOCK_GLYPHS[name].map(function (d, i) { return h('path', { key: i, d: d }); }));
  }
  function dockItems(dock) {
    var raw = dock.items || [];
    if (typeof raw === 'string') raw = raw.split(',');
    return raw.map(function (it, i) {
      if (typeof it === 'string') it = { label: it.trim() };
      return { id: it.id != null ? String(it.id) : String(i), label: it.label || String(it.id || i + 1), icon: it.icon };
    }).filter(function (it) { return it.label; });
  }
  /* The dock pocket in panel coordinates (y from the panel's top), and the sidebar it opens. Pure, like morphGeometry. */
  function dockGeometry(G, dock, sb, n, state) {
    var r = G.radius, pr = G.pocketRadius, PH = G.PH, PW = G.PW;
    var depth = dock.iconSize + 2 * dock.padding, len = 2 * dock.padding + n * dock.iconSize + Math.max(0, n - 1) * dock.gap;
    var left = dock.edge !== 'right';
    /* The free stretch of the edge: below the header (fitted at its lockup height, so hovering it never moves the dock)
       on the left; above the footer on the right. */
    var a = left && G.header && G.header.pos === 'top-left' ? G.header[1] + 2 * pr : r + pr;
    /* The sidebar button sits in the gap above the dock (below the header on the left, below the top corner on the
       right), so the dock starts low enough to leave it room. */
    var lockH = left && G.header && G.header.pos === 'top-left' ? G.header[1] : 0;
    if (sb.toggle !== false) a = Math.max(a, (left ? lockH : r) + 48);
    var z = !left && G.footer ? PH - G.footer[1] - 2 * pr : PH - r - pr;
    len = Math.min(len, Math.max(0, z - a));
    var y = typeof dock.align === 'number' ? Math.max(a, Math.min(z - len, dock.align)) : dock.align === 'end' ? z - len : dock.align === 'center' ? Math.round((a + z - len) / 2) : a;
    var sw = Math.max(depth, Math.min(sb.width, PW - depth - 4 * pr - 120));
    var crackH = Math.max(len, Math.min(sb.height, z - y));
    var crack = sb.expansion === 'crack' && state !== 'collapsed';
    return { left: left, depth: depth, len: len, y: y, sidebarW: sw, crackH: crackH,
      /* The dock's corners: dock.radius, else the pocket radius, never more than the pocket's depth or length allows. */
      toggleY: Math.round(((left ? lockH : 0) + y) / 2),
      pocket: { w: crack ? depth + sw : depth, h: crack ? crackH : len, y: y,
        r: Math.max(0, Math.min(dock.radius != null ? dock.radius : pr, Math.floor((crack ? Math.min(depth + sw, crackH) : Math.min(depth, len)) / 2) - 1, Math.floor((y - (left && G.header ? G.header[1] : 0)) / 2), Math.floor((PH - y - (crack ? crackH : len)) / 2))) } };
  }

  /* The outline shifted along x and y, so an element that is not at the panel's left edge can clip ITSELF to the shell's shape. */
  function morphShift(path, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) return path;
    var t = path.split(' '), out = [], i = 0;
    var f = function (v) { return String(Math.round((parseFloat(v) + dx) * 100) / 100); }, g = function (v) { return String(Math.round((parseFloat(v) + dy) * 100) / 100); };
    while (i < t.length) {
      var c = t[i++]; out.push(c);
      if (c === 'M' || c === 'L') { out.push(f(t[i]), g(t[i + 1])); i += 2; }
      else if (c === 'H') { out.push(f(t[i])); i += 1; }
      else if (c === 'V') { out.push(g(t[i])); i += 1; }
      else if (c === 'A') { out.push(t[i], t[i + 1], t[i + 2], t[i + 3], t[i + 4], f(t[i + 5]), g(t[i + 6])); i += 7; }
    }
    return out.join(' ');
  }
  /* The shell shares its theme and two containers with whatever opens inside it: the panel's drawer layer and the root. */
  var ShellContext = R.createContext(null);
  function MorphShell(p) {
    var ref = useRef(null), size = useState({ w: 0, h: 0 }), hover = useState(false), id = useId().replace(/:/g, '');
    var rootEl = useState(null), layerEl = useState(null);
    /* Dock and sidebar state. The sidebar is 'collapsed', 'open' or 'pinned'; controlled by sidebarState, else internal.
       sticky: an open sidebar that was clicked open stays until it is closed, rather than closing when the pointer leaves. */
    var dockOn = !!p.dock;
    var dock = dockOn ? Object.assign({}, DOCK_DEFAULTS, p.dock === true ? {} : p.dock) : null;
    var sb = Object.assign({}, SIDEBAR_DEFAULTS, p.sidebar || {});
    var items = dock ? dockItems(dock) : [];
    var sbState = useState(p.defaultSidebarState || 'collapsed'), sticky = useState(p.defaultSidebarState === 'open'), timers = useRef({});
    /* A new default (a design tool's tweak, say) resets the uncontrolled state; a default of 'open' stays open. */
    var firstDefault = useRef(true);
    R.useEffect(function () {
      if (firstDefault.current) { firstDefault.current = false; return; }
      if (p.defaultSidebarState) { sbState[1](p.defaultSidebarState); sticky[1](p.defaultSidebarState === 'open'); }
    }, [p.defaultSidebarState]);
    var sidebarState = p.sidebarState || sbState[0];
    var spaceSt = useState(p.defaultActiveSpace != null ? String(p.defaultActiveSpace) : (items[0] && items[0].id));
    var activeSpace = p.activeSpace != null ? String(p.activeSpace) : spaceSt[0];
    var setSidebar = function (v, stick) {
      if (!p.sidebarState) sbState[1](v);
      sticky[1](!!stick);
      if (p.onSidebarStateChange && v !== sidebarState) p.onSidebarStateChange(v);
    };
    var setSpace = function (v) { if (p.activeSpace == null) spaceSt[1](v); if (p.onActiveSpaceChange && v !== activeSpace) p.onActiveSpaceChange(v); };
    var clearT = function () { clearTimeout(timers.current.open); clearTimeout(timers.current.close); };
    var setRoot = R.useCallback(function (el) { ref.current = el; rootEl[1](el); }, []);
    R.useEffect(function () {
      var el = ref.current; if (!el) return;
      var set = function (w, hh) { w = Math.round(w); hh = Math.round(hh); size[1](function (o) { return o.w === w && o.h === hh ? o : { w: w, h: hh }; }); };
      set(el.clientWidth, el.clientHeight);
      if (typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(function (e) { set(e[0].contentRect.width, e[0].contentRect.height); });
      ro.observe(el);
      return function () { ro.disconnect(); };
    }, []);
    var vw = size[0].w || 1280, vh = size[0].h || 800, bp = p.breakpoints || [640, 1024];
    var layout = p.layout && p.layout !== 'auto' ? p.layout : vw < bp[0] ? 'phone' : vw < bp[1] ? 'tablet' : 'desktop';
    var T = Object.assign({}, MORPH_LAYOUTS[layout], (p.layouts || {})[layout]);
    /* `pockets` wins over the per-layout spec: false turns that pocket off in every layout. */
    var set = p.pockets || {};
    ['header', 'footer', 'left', 'right', 'leftAlign', 'rightAlign'].forEach(function (k) { if (set[k] !== undefined) T[k] = set[k]; });
    /* Content given to a side pocket that nothing else switched on opens it: a pocket you fill should not stay shut. */
    var given = function (n) { return p[n] != null || R.Children.toArray(p.children).some(function (k) { return k && k.props && k.props.slot === n; }); };
    ['left', 'right'].forEach(function (n) { if (T[n] === false && set[n] === undefined && given(n)) T[n] = 'compact'; });
    var day = p.theme === 'day', swap = p.swap !== false, motion = p.motion != null ? p.motion : 560;
    /* The dock takes its edge: no side pocket there. */
    /* headerPosition (prop, else the layout's, else headerAlign 'center' → 'top-center', else 'top-left'). A header on a
       side takes that edge: a side pocket there is switched off and the dock moves to the other edge. */
    var hPos = p.headerPosition || T.headerPosition || (p.headerAlign === 'center' ? 'top-center' : 'top-left');
    if (MORPH_HEADER_POSITIONS.indexOf(hPos) < 0) hPos = 'top-left';
    if (dock && (hPos === 'left' || hPos === 'right') && (dock.edge === 'right' ? 'right' : 'left') === hPos) dock.edge = hPos === 'left' ? 'right' : 'left';
    if (hPos === 'left' || hPos === 'right') T[hPos] = false;
    if (dock) T[dock.edge === 'right' ? 'right' : 'left'] = false;
    var hCorner = hPos === 'top-left', hTop = hCorner || hPos === 'top-center';
    var settled = !!dock && sidebarState === 'pinned' && sb.expansion !== 'crack' && dock.edge !== 'right' && hCorner;
    var G = morphGeometry({ vw: vw, vh: vh, margin: T.margin, radius: T.radius, size: T.size, swap: swap || settled, hover: hover[0] || settled, header: T.header, footer: T.footer, left: T.left, right: T.right, leftAlign: T.leftAlign, rightAlign: T.rightAlign, headerPosition: hPos });
    var DG = dock && items.length ? dockGeometry(G, dock, sb, items.length, sidebarState) : null;
    if (DG) {
      /* Pinned glass on the header's side: the header widens to the sidebar's width (showing the lockup) and the sidebar settles beneath it. */
      if (settled && G.header) G.header = [Math.max(G.header[0], DG.depth + DG.sidebarW), G.header[1]];
      G[DG.left ? 'left' : 'right'] = DG.pocket;
      G.path = G.repath();
    }
    var m = G.margin, s = G.scale, path = G.path, open = G.shown === 'lockup';
    var sbOpen = !!DG && sidebarState !== 'collapsed', glassSb = !!DG && sb.expansion !== 'crack';
    /* Pointer and keys. Entering an icon opens its space (after openDelay); leaving the dock and sidebar closes a sidebar
       that was only hovered open (after closeDelay); a click keeps it; Escape closes; Cmd/Ctrl+\ pins or unpins. */
    var enterSpace = function (it) {
      clearT();
      if (sidebarState === 'pinned' || sticky[0]) return;
      if (sidebarState === 'open') { setSpace(it.id); return; }
      timers.current.open = setTimeout(function () { setSpace(it.id); setSidebar('open', false); }, sb.openDelay);
    };
    var clickSpace = function (it) {
      clearT();
      /* A click changes the page to that space. The sidebar stays as it was: pinned stays pinned; otherwise it shows in
         hover mode and closes when the pointer leaves. Only the sidebar button pins. */
      setSpace(it.id);
      if (sidebarState !== 'pinned') setSidebar('open', false);
    };
    var enterZone = function () { clearTimeout(timers.current.close); };
    var leaveZone = function () {
      clearTimeout(timers.current.open);
      if (sidebarState !== 'open' || sticky[0]) return;
      timers.current.close = setTimeout(function () { setSidebar('collapsed', false); }, sb.closeDelay);
    };
    var togglePin = function () { clearT(); setSidebar(sidebarState === 'pinned' ? 'open' : 'pinned', sidebarState === 'pinned'); };
    /* The top bar's sidebar toggle: hover peeks the active space's sidebar, a click pins it, a click on a pinned (or
       kept-open) sidebar collapses it. */
    var enterToggle = function () {
      clearT();
      if (sidebarState !== 'collapsed') return;
      timers.current.open = setTimeout(function () { setSidebar('open', false); }, sb.openDelay);
    };
    var clickToggle = function () {
      clearT();
      setSidebar(sidebarState === 'pinned' ? 'collapsed' : 'pinned', false);
    };
    R.useEffect(function () {
      if (!dockOn) return;
      var key = function (e) {
        if (e.key === 'Escape' && sidebarState === 'open') setSidebar('collapsed', false);
        if (e.key === '\\' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSidebar(sidebarState === 'pinned' ? 'collapsed' : 'pinned', false); }
      };
      document.addEventListener('keydown', key);
      return function () { document.removeEventListener('keydown', key); };
    }, [dockOn, sidebarState]);
    R.useEffect(function () { return clearT; }, []);
    var hw = G.header ? G.header[0] : 0, hh = G.header ? G.header[1] : 0, fw = G.footer ? G.footer[0] : 0, fh = G.footer ? G.footer[1] : 0;
    var crest = day ? ['var(--color-graphite)', 'var(--color-graphite)'] : ['var(--color-frost)', 'var(--color-paper)'];
    var on = function () { hover[1](true); }, off = function () { hover[1](false); };
    /* Content for the pockets: the `footer`, `left` and `right` props (a node, or a function given the pocket), else any child marked slot="footer" | "left" | "right". */
    var kids = R.Children.toArray(p.children), slotOf = function (k) { return k && k.props && k.props.slot; };
    var isSlot = function (k) { var n = slotOf(k); return n === 'topbar' || n === 'footer' || n === 'left' || n === 'right' || n === 'header' || n === 'lockup' || n === 'sidebar'; };
    var fill = function (name, spec, geo, variant) {
      var node = p[name];
      if (typeof node === 'function') return geo ? node({ variant: variant, width: geo[0], height: geo[1], scale: s, theme: day ? 'day' : 'night', layout: layout }) : null;
      return node != null ? node : kids.filter(function (k) { return slotOf(k) === name; });
    };
    var crescent = function (gid, cls) { return h('path', { className: cls, d: CRESCENT_D, fill: 'url(#' + gid + ')' }); };
    var side = function (name, geo, variant) {
      if (!geo || geo.header) return null;
      var at = name === 'left' ? { left: m } : { right: m };
      return h('div', { key: name, className: 'ob-morph__side ob-morph__side--' + name, style: Object.assign({ top: m + geo.y, width: geo.w, height: geo.h }, at) }, fill(name, variant, [geo.w, geo.h], variant));
    };
    /* The header pocket shows the built-in wordmark and crescent, or the consumer's own: `header` is the mark at rest, `lockup` the wordmark when
       the pocket opens (hover or focus). Either can be a node, or a function given the pocket; the one left out stays built in. Custom content is
       laid out at scale 1 (96 x 72 mark, 340 x 88 lockup) and zoomed with the pockets, and the two cross-fade over the pocket's own morph. */
    var named = function (name) { var n = p[name]; if (n != null) return n; var s2 = kids.filter(function (k) { return slotOf(k) === name; }); return s2.length ? s2 : null; };
    var headerC = named('header'), lockupC = named('lockup'), custom = headerC != null || lockupC != null;
    var logo = function (sfx, isOpen) {
      return h('div', { className: cx('ob-morph__logo', isOpen && 'is-open'), style: { zoom: s } },
        h('a', { className: 'ob-morph__link', href: p.href || '/', 'aria-label': p.label || 'Oblivion home', target: p.newTab ? '_blank' : undefined, rel: p.newTab ? 'noopener noreferrer' : undefined },
          h('span', { className: 'ob-morph__lockup' },
            h('span', { className: 'ob-morph__word', 'aria-hidden': true }, 'Oblivion'),
            h('span', { className: 'ob-morph__crescent', 'aria-hidden': true },
              h('svg', { viewBox: '0 0 203 203', width: 48, height: 48 },
                h('defs', null,
                  h('linearGradient', { id: id + 'cr' + sfx, x1: 1, y1: 0, x2: 0, y2: 0 }, h('stop', { offset: 0, style: { stopColor: crest[0] } }), h('stop', { offset: 1, style: { stopColor: crest[1] } })),
                  h('linearGradient', { id: id + 'co' + sfx, x1: 0, y1: 0, x2: 1, y2: 0 }, h('stop', { offset: 0, style: { stopColor: crest[0] } }), h('stop', { offset: 1, style: { stopColor: crest[1] } }))),
                crescent(id + 'cr' + sfx), crescent(id + 'co' + sfx, 'ob-morph__crest-open'))))));
    };
    var face = function (variant, node, w, ht) {
      var here = variant === 'lockup' ? open : !open;
      var inner = node != null
        ? h('div', { className: 'ob-morph__custom', style: { width: w, height: ht, zoom: s } }, typeof node === 'function' ? node({ variant: variant, width: Math.round(w * s), height: Math.round(ht * s), scale: s, theme: day ? 'day' : 'night', layout: layout }) : node)
        : logo(variant === 'lockup' ? 'l' : 'm', variant === 'lockup');
      return h('div', Object.assign({ key: variant, className: 'ob-morph__face ob-morph__face--' + variant }, here ? {} : { 'aria-hidden': true, inert: '' }), inner);
    };
    var faces = custom ? [face('mark', headerC, 96, 72)].concat(swap ? [face('lockup', lockupC, 340, 88)] : []) : null;
    /* The sidebar's content: renderSidebar({ space, state, pinned, close, pin }) or, in markup, the child with
       slot="sidebar" whose data-space matches the active space (one without data-space is the fallback). */
    var activeItem = items.filter(function (it) { return it.id === activeSpace; })[0] || items[0];
    var sidebarBody = function () {
      if (!DG || !activeItem) return null;
      if (typeof p.renderSidebar === 'function') return p.renderSidebar({ space: activeItem, state: sidebarState, pinned: sidebarState === 'pinned', close: function () { setSidebar('collapsed', false); }, pin: togglePin });
      var cands = kids.filter(function (k) { return slotOf(k) === 'sidebar'; });
      var hit = cands.filter(function (k) { return String(k.props['data-space']) === activeItem.id; });
      return hit.length ? hit : cands.filter(function (k) { return k.props['data-space'] == null; });
    };
    var sidebarId = id + 'sb';
    var sidebarHead = DG && h('div', { className: 'ob-morph__sidebar-head' },
      h('h2', { className: 'ob-morph__sidebar-title' }, activeItem ? activeItem.label : ''));
    var sidebarProps = function (cls, style) {
      return Object.assign({ id: sidebarId, className: cx('ob-morph__sidebar', cls, 'is-' + sidebarState, DG && !DG.left && 'ob-morph__sidebar--right'), style: style,
        'aria-label': activeItem ? activeItem.label : 'Sidebar', onMouseEnter: enterZone, onMouseLeave: leaveZone }, sbOpen ? {} : { 'aria-hidden': true, inert: '' });
    };
    /* Glass: wall to wall on the dock's side, inside the clipped panel. Padded clear of the header, the dock and the footer. */
    var glassW = DG ? (settled && G.header ? G.header[0] : DG.depth + DG.sidebarW) : 0;
    /* The glass clips ITSELF with the shell's outline (blur layers are not reliably clipped by a parent's clip-path), so
       no corner, pocket or edge of the shell is ever covered. It opens by growing its width from behind the dock, its
       clip morphing in step (same duration and curve), while its content stays put at full width beneath. */
    var glassNow = sbOpen ? glassW : 0;
    /* It reaches up only to the header's bottom: the band beside the header stays free for the top bar. */
    var glassTop = (hTop || p.topbar) && G.header ? G.header[1] : (p.topbar ? (p.topbar.height || Math.round(MORPH_POCKETS.header.lockup[1] * s)) : 0);
    var glassEl = DG && glassSb && h('aside', sidebarProps('ob-morph__sidebar--glass', {
      top: glassTop, width: glassNow, clipPath: "path('" + morphShift(path, DG.left ? 0 : -(G.PW - glassNow), -glassTop) + "')"
    }), h('div', { className: 'ob-morph__sidebar-in', style: {
      width: glassW,
      paddingTop: 0,
      paddingBottom: !DG.left && G.footer ? G.footer[1] : 0,
      paddingLeft: DG.left ? DG.depth : 0, paddingRight: DG.left ? 0 : DG.depth
    } }, sidebarHead, h('div', { className: 'ob-morph__sidebar-body' }, sidebarBody())));
    /* Crack: on the ground inside the widened dock pocket; its clip opens with the cut. */
    var crackEl = DG && !glassSb && h('aside', sidebarProps('ob-morph__sidebar--crack', Object.assign({
      top: m + DG.y, width: DG.sidebarW, height: DG.crackH,
      clipPath: sbOpen ? 'inset(0 0 0 0)' : (DG.left ? 'inset(0 100% ' + (DG.crackH - DG.len) + 'px 0)' : 'inset(0 0 ' + (DG.crackH - DG.len) + 'px 100%)')
    }, DG.left ? { left: m + DG.depth } : { right: m + DG.depth })), sidebarHead, h('div', { className: 'ob-morph__sidebar-body' }, sidebarBody()));
    /* Top bar: inside the panel, from just past the header pocket to the right edge, as tall as the header at rest. It
       follows the header as it widens (pinned glass) and holds the sidebar toggle, then the consumer's slot="topbar". */
    var tbOn = !!p.topbar, tbH = p.topbar && p.topbar.height ? p.topbar.height : (G.header ? G.header[1] : Math.round(MORPH_POCKETS.header.lockup[1] * s));
    var tbContent = kids.filter(function (k) { return slotOf(k) === 'topbar'; });
    var toggleLabel = sidebarState === 'pinned' ? 'Collapse sidebar' : 'Pin sidebar';
    var topbarEl = tbOn && h('div', { className: 'ob-morph__topbar', style: { height: tbH, left: (G.header && hCorner ? G.header[0] : 0) + G.pocketRadius + 8 } },
      h('div', { className: 'ob-morph__topbar-slot' }, tbContent));
    /* The sidebar button: inside the panel, in the gap between the header pocket and the dock, centred on the dock's
       column. Hover peeks the active space's sidebar; a click pins it, a second click collapses it. */
    var toggleEl = DG && sb.toggle !== false && h('button', { type: 'button', className: 'ob-morph__dock-btn ob-morph__toggle', 'aria-label': toggleLabel, title: toggleLabel + '  \u2318\\',
      'aria-pressed': sidebarState === 'pinned', 'aria-controls': sidebarId, onMouseEnter: function () { enterZone(); enterToggle(); }, onMouseLeave: leaveZone, onClick: clickToggle,
      style: Object.assign({ top: DG.toggleY - 16 }, DG.left ? { left: Math.round(DG.depth / 2) - 16 } : { right: Math.round(DG.depth / 2) - 16 }) },
      h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': true, className: 'ob-morph__glyph' },
        h('path', { d: 'M3.5 7.5a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z' }), h('path', { d: 'M9.5 4.5v15' })));
    var dockEl = DG && h('nav', { className: 'ob-morph__dock', 'aria-label': dock.label || 'Spaces', onMouseEnter: enterZone, onMouseLeave: leaveZone,
      style: Object.assign({ top: m + DG.y, width: DG.depth, height: DG.len, padding: dock.padding + 'px 0', gap: dock.gap, '--ob-dock-btn': dock.iconSize + 'px', '--ob-dock-r': (sbOpen && !glassSb ? 0 : DG.pocket.r) + 'px' }, DG.left ? { left: m } : { right: m }) },
      items.map(function (it) {
        var cur = activeItem && it.id === activeItem.id;
        return h('button', { key: it.id, type: 'button', className: cx('ob-morph__dock-btn', cur && 'is-current'), 'aria-label': it.label, title: it.label,
          'aria-expanded': cur && sbOpen, 'aria-controls': sidebarId, onMouseEnter: function () { enterSpace(it); }, onFocus: function () { enterSpace(it); }, onClick: function () { clickSpace(it); } },
          dockGlyph(it.icon, it.label));
      }));
    /* What the page should clear on the dock's side: the dock, or the whole sidebar while it is pinned. */
    var sideClear = DG ? (sidebarState === 'pinned' ? (glassSb ? glassW : DG.depth + DG.sidebarW) : DG.depth) : 0;
    /* The header element spans its cut-out from the shell's outer edge (margin included), so the logo is centred in the
       notch as it reads. */
    var hy = G.header ? Math.round((G.PH - hh) / 2) : 0;
    var headerBox = { 'top-left': { left: 0, top: 0, width: hw + m, height: hh + m },
      'top-center': { left: m + Math.round((G.PW - hw) / 2), top: 0, width: hw, height: hh + m },
      'bottom-center': { left: m + Math.round((G.PW - hw) / 2), bottom: 0, width: hw, height: hh + m },
      left: { left: 0, top: m + hy, width: hw + m, height: hh },
      right: { right: 0, top: m + hy, width: hw + m, height: hh } }[hPos];
    var ctx = { theme: day ? 'day' : 'night', root: rootEl[0], layer: layerEl[0], headerPosition: hPos };
    return h(ShellContext.Provider, { value: ctx }, h('div', {
      ref: setRoot, 'data-layout': layout, 'data-header': G.rest || 'off', 'data-dock': DG ? (DG.left ? 'left' : 'right') : 'off', 'data-header-position': hPos, 'data-sidebar': DG ? sidebarState : 'off', 'data-space': DG && activeItem ? activeItem.id : undefined, 'data-footer': G.footer ? T.footer : 'off', 'data-left': G.left ? T.left : 'off', 'data-right': G.right ? T.right : 'off',
      className: cx('ob-morph', day ? 'ob-morph--day' : 'ob-morph--night', p.fit === 'viewport' && 'ob-morph--viewport', p.drift && 'ob-morph--drift', p.className),
      style: Object.assign({
        '--ob-morph-scale': s, '--ob-morph-dur': motion + 'ms', '--ob-morph-margin': m + 'px', '--ob-morph-pocket-radius': G.pocketRadius + 'px',
        '--ob-morph-header-w': hw + 'px', '--ob-morph-header-h': hh + 'px', '--ob-morph-footer-w': fw + 'px', '--ob-morph-footer-h': fh + 'px',
        '--ob-morph-left-w': (DG && DG.left ? sideClear : G.left ? G.left.w : 0) + 'px', '--ob-morph-left-h': (G.left ? G.left.h : 0) + 'px', '--ob-morph-left-y': (G.left ? G.left.y : 0) + 'px',
        '--ob-morph-right-w': (DG && !DG.left ? sideClear : G.right ? G.right.w : 0) + 'px', '--ob-morph-right-h': (G.right ? G.right.h : 0) + 'px', '--ob-morph-right-y': (G.right ? G.right.y : 0) + 'px',
        '--ob-morph-topbar-h': (tbOn ? tbH : 0) + 'px', '--ob-morph-dock-w': (DG ? DG.depth : 0) + 'px', '--ob-morph-sidebar-w': (DG ? DG.sidebarW : 0) + 'px'
      }, p.style)
    },
      h('div', { className: 'ob-morph__panel', style: { inset: m, clipPath: "path('" + path + "')" } },
        h('div', { className: 'ob-morph__scroll' }, kids.filter(function (k) { return !isSlot(k) && (!DG || !k.props || k.props['data-space'] == null || String(k.props['data-space']) === (activeItem && activeItem.id)); })),
        glassEl,
        topbarEl,
        toggleEl,
        h('div', { className: 'ob-morph__layer', ref: layerEl[1] })),
      h('svg', { className: 'ob-morph__rim', 'aria-hidden': true, viewBox: '0 0 ' + G.PW + ' ' + G.PH, style: { left: m, top: m, width: G.PW, height: G.PH } },
        h('defs', null, h('linearGradient', { id: id + 'rim', x1: 0, y1: 0, x2: 1, y2: 1 },
          h('stop', { offset: 0, style: { stopColor: 'var(--color-blue-steel)' } }),
          h('stop', { offset: 0.5, style: { stopColor: 'var(--color-graphite)' } }),
          h('stop', { offset: 1, style: { stopColor: 'var(--color-blue-steel)' } }))),
        h('path', { d: path, style: { d: "path('" + path + "')" }, fill: 'none', stroke: 'url(#' + id + 'rim)', strokeWidth: p.rim != null ? p.rim : 1, opacity: p.rimOpacity != null ? p.rimOpacity : 0.4 })),
      G.header && h('div', { className: cx('ob-morph__header', 'ob-morph__header--' + hPos, open && 'is-open', custom && 'ob-morph__header--custom'), style: headerBox, onMouseEnter: on, onMouseLeave: off, onFocus: on, onBlur: off }, custom ? faces : logo('', false)),
      G.footer && h('div', { className: 'ob-morph__footer', style: { right: m, bottom: m, width: fw, height: fh } }, fill('footer', T.footer, G.footer, T.footer)),
      DG && DG.left ? null : side('left', G.left, T.left), DG && !DG.left ? null : side('right', G.right, T.right), crackEl, dockEl));
  }

  /* ---------- Shell drawers: a panel that slides in from an edge ----------
     scope 'panel' opens inside the landscape panel, over its interior background, and the panel's own cut clips it around the
     pockets. Scope 'shell' covers the whole shell, margin and pockets included. This is the reference implementation: the markup,
     classes, data attributes and motion that the app's Base UI Drawer shares, with Escape, outside press and focus return but no
     focus trap. In an app use Base UI's Drawer (swipe, focus management, nesting) and keep these classes. */
  function ShellDrawer(p) {
    var ctx = R.useContext(ShellContext) || {}, scope = p.scope === 'shell' ? 'shell' : 'panel', edge = p.edge || 'right';
    var theme = p.theme || ctx.theme || 'night', want = !!p.open, phase = useState(want ? 'opening' : 'closed'), pop = useRef(null), back = useRef(null), tid = useId();
    var onClose = function () { if (p.onOpenChange) p.onOpenChange(false); if (p.onClose) p.onClose(); };
    R.useEffect(function () {
      var reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, timer, raf;
      if (want && phase[0] !== 'open') {
        if (phase[0] === 'closed' || phase[0] === 'closing') phase[1]('opening');
        raf = requestAnimationFrame(function () { raf = requestAnimationFrame(function () { phase[1]('open'); }); });
      } else if (!want && (phase[0] === 'open' || phase[0] === 'opening')) {
        phase[1]('closing');
        timer = setTimeout(function () { phase[1]('closed'); }, reduce ? 0 : 600);
      }
      return function () { if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer); };
    }, [want]);
    R.useEffect(function () {
      if (phase[0] === 'closed') return;
      var prev = document.activeElement;
      if (pop.current) pop.current.focus();
      var key = function (e) { if (e.key === 'Escape') onClose(); };
      document.addEventListener('keydown', key);
      return function () { document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); };
    }, [phase[0] === 'closed']);
    if (phase[0] === 'closed') return null;
    var st = phase[0] === 'opening' ? { 'data-starting-style': '' } : phase[0] === 'closing' ? { 'data-ending-style': '' } : { 'data-open': '' };
    var node = h('div', { className: cx('ob-shell-drawer', 'ob-shell-drawer--' + scope, p.className), 'data-edge': edge, style: p.style },
      h('div', Object.assign({ className: 'ob-shell-drawer__backdrop', ref: back, onClick: onClose }, st)),
      h('div', Object.assign({ className: cx('ob-shell-drawer__popup', 'ob-glass', 'ob-glass--' + theme, 'ob-shell-drawer__popup--' + theme), ref: pop, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tid, tabIndex: -1, 'data-edge': edge, style: p.size ? { '--ob-shell-drawer-size': typeof p.size === 'number' ? p.size + 'px' : p.size } : undefined }, st),
        h('header', { className: 'ob-shell-drawer__header' },
          h('h2', { id: tid, className: 'ob-shell-drawer__title' }, p.title),
          h('button', { type: 'button', className: 'ob-shell-drawer__close', 'aria-label': p.closeLabel || 'Close', onClick: onClose },
            h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true }, h('path', { d: 'M3.5 3.5l9 9M12.5 3.5l-9 9', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' })))),
        h('div', { className: 'ob-shell-drawer__body' }, p.children)));
    var host = scope === 'shell' ? ctx.root : ctx.layer;
    return host && window.ReactDOM ? window.ReactDOM.createPortal(node, host) : node;
  }

  /* ---------- Bento grid: glass cells on a ground ----------
     The cells are GlassPanel recipes: the pair's variant (landscape or software, night or day) decides the glass, so a grid
     can only ever match its ground. With no children it lays out the seven-cell demo (lg, sm, tall, sm, wide, sm, sm), no text. */
  var BENTO_DEMO = ['lg', 'sm', 'tall', 'sm', 'wide', 'sm', 'sm'];
  var BENTO_GLASS = { night: { landscape: 'night', software: 'night-software' }, day: { landscape: 'day', software: 'day-software' } };
  function BentoCell(p) {
    return h('div', { className: cx('ob-glass', 'ob-glass--' + (p.variant || 'night'), 'ob-bento__cell', 'ob-bento__cell--' + (p.size || 'sm'), p.className), style: Object.assign({ '--ob-i': p.index || 0 }, p.style) }, p.children);
  }
  function BentoGrid(p) {
    var theme = p.theme === 'day' ? 'day' : 'night', surface = p.surface === 'software' ? 'software' : 'landscape', variant = BENTO_GLASS[theme][surface];
    var lumens = theme + (surface === 'software' ? '-software' : '');
    var cells = p.children != null
      ? R.Children.toArray(p.children).map(function (k, i) { return R.isValidElement(k) && k.type === BentoCell ? R.cloneElement(k, { variant: variant, index: i }) : h(BentoCell, { key: i, variant: variant, index: i }, k); })
      : (p.cells || BENTO_DEMO).map(function (size, i) { return h(BentoCell, { key: i, size: size, variant: variant, index: i }); });
    return h('div', { className: cx('ob-bento', p.lumens !== false && 'ob-lumens ob-lumens--' + lumens, p.shell && 'ob-bento--shell', p.className), style: p.style },
      h('div', { className: 'ob-bento__grid' }, cells));
  }

  /* ---------- Charts: the base data-viz library (EvilCharts API, Oblivion look) ----------
     Each chart is a compound component, as on evilcharts.com: the root owns `data` + `config`, and the parts are children
     (<AreaChart.Grid/>, <AreaChart.XAxis/>, <AreaChart.Area dataKey variant/>, <AreaChart.Tooltip/>, <AreaChart.Legend/>…).
     With no part children a chart renders a sensible default set, so `<AreaChart data config/>` also works.
     Colour: config[key].color, or EvilCharts' colors: { light: [...], dark: [...] } (several stops = a gradient), else the
     six validated chart slots in config order. A seventh series is never given a generated hue: fold it into "Other".
     Text always wears text tokens. Every chart has hover + keyboard focus, a legend from two series, and a table view.
     Drawn in dependency-free SVG (EvilCharts uses Recharts); no network, no other libraries. */
  var CHART_SLOTS = 6, CHART_MAX_SERIES = 12, CHART_STOPS = 4;
  var DUR_SLOW = 680, EASE_SOFT = 'cubic-bezier(.22, 1, .36, 1)';

  /* Parts: markers the roots read from their children. */
  function chartPart(name) { var f = function () { return null; }; f.displayName = name; f.ob = name; return f; }
  var PGrid = chartPart('Grid'), PXAxis = chartPart('XAxis'), PYAxis = chartPart('YAxis'), PTooltip = chartPart('Tooltip'), PLegend = chartPart('Legend');
  var PDot = chartPart('Dot'), PActiveDot = chartPart('ActiveDot'), PArea = chartPart('Area'), PLine = chartPart('Line'), PBar = chartPart('Bar');
  var PRadar = chartPart('Radar'), PPie = chartPart('Pie'), PLabel = chartPart('Label'), PCenter = chartPart('Center'), PRadialBar = chartPart('RadialBar');
  var PNode = chartPart('Node'), PNodeLabel = chartPart('NodeLabel'), PLink = chartPart('Link');
  function partsOf(children) {
    var out = [];
    var walk = function (c) {
      if (!c || typeof c !== 'object') return;
      if (Array.isArray(c)) { c.forEach(walk); return; }
      if (c.type === F) { R.Children.forEach(c.props.children, walk); return; }
      var name = c.type && (c.type.ob || (c.props && c.props.part));
      if (name) out.push({ name: name, props: c.props || {} });
    };
    R.Children.forEach(children, walk);
    return { all: out, get: function (n) { for (var i = 0; i < out.length; i++) if (out[i].name === n) return out[i].props; return null; }, list: function (n) { return out.filter(function (x) { return x.name === n; }).map(function (x) { return x.props; }); }, empty: !out.length };
  }
  function subParts(props) { var q = partsOf(props && props.children); return { dot: q.get('Dot'), active: q.get('ActiveDot') }; }

  /* Series colours: one CSS variable per series and theme, so day and night each get their own step. */
  function chartColors(config, keys) {
    var style = {};
    var series = keys.map(function (k, i) {
      var c = (config || {})[k] || {}, day = c.colors && c.colors.light ? [].concat(c.colors.light) : c.color ? [c.color] : null;
      var night = c.colors && c.colors.dark ? [].concat(c.colors.dark) : day, stops = Math.min(CHART_STOPS, Math.max(day ? day.length : 1, night ? night.length : 1));
      if (i < CHART_MAX_SERIES) {
        if (day) { style['--ob-s' + i + '-day'] = day[0]; day.slice(0, CHART_STOPS).forEach(function (v, j) { style['--ob-s' + i + '-g' + j + '-day'] = v; }); }
        if (night) { style['--ob-s' + i + '-night'] = night[0]; night.slice(0, CHART_STOPS).forEach(function (v, j) { style['--ob-s' + i + '-g' + j + '-night'] = v; }); }
      }
      var color = i < CHART_MAX_SERIES ? 'var(--ob-s' + i + ')' : 'var(--color-on-surface-muted)';
      return { key: k, i: i, label: c.label || k, color: color, stops: stops, stop: function (j) { return i < CHART_MAX_SERIES ? 'var(--ob-s' + i + '-g' + j + ')' : color; } };
    });
    return { series: series, style: style };
  }
  function chartFormat(f, max) {
    if (f) return f;
    var nf = new Intl.NumberFormat(undefined, Math.abs(max || 0) >= 10000 ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: 2 });
    return function (v) { return v == null || isNaN(v) ? '–' : nf.format(v); };
  }
  function niceTicks(lo, hi, count) {
    if (lo === hi) hi = lo + 1;
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / count))), err = span / count / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t0 = Math.floor(lo / step) * step, t1 = Math.ceil(hi / step) * step, out = [];
    for (var t = t0; t <= t1 + step / 2; t += step) out.push(+t.toFixed(10));
    return out;
  }
  function useChartWidth(fallback) {
    var ref = useRef(null), st = useState(fallback);
    R.useEffect(function () {
      var el = ref.current; if (!el) return;
      var set = function (w) { w = Math.round(w); if (w > 0) st[1](function (o) { return o === w ? o : w; }); };
      set(el.clientWidth);
      if (typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(function (e) { set(e[0].contentRect.width); });
      ro.observe(el);
      return function () { ro.disconnect(); };
    }, []);
    return [ref, st[0]];
  }
  /* Selection: a clicked legend entry or series is selected and the rest recede. */
  function useSelection(p, initialKey) {
    var st = useState(p[initialKey] != null ? p[initialKey] : null);
    var set = function (k) { var next = st[0] === k ? null : k; st[1](next); if (p.onSelectionChange) p.onSelectionChange(next); };
    return [st[0], set];
  }
  /* Curves: linear, monotone (never overshoots), step, bump (flat tangents at every point). */
  function curvePath(pts, curve) {
    if (!pts.length) return '';
    var d = 'M' + pts[0][0] + ',' + pts[0][1], i;
    if (curve === 'step') { for (i = 1; i < pts.length; i++) { var mx = (pts[i - 1][0] + pts[i][0]) / 2; d += 'H' + mx + 'V' + pts[i][1] + 'H' + pts[i][0]; } return d; }
    if (curve === 'bump') { for (i = 1; i < pts.length; i++) { var bx = (pts[i - 1][0] + pts[i][0]) / 2; d += 'C' + bx + ',' + pts[i - 1][1] + ' ' + bx + ',' + pts[i][1] + ' ' + pts[i][0] + ',' + pts[i][1]; } return d; }
    if (curve === 'linear' || pts.length < 3) { for (i = 1; i < pts.length; i++) d += 'L' + pts[i][0] + ',' + pts[i][1]; return d; }
    var n = pts.length, s = [], m = [];
    for (i = 0; i < n - 1; i++) s.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
    for (i = 0; i < n - 1; i++) { if (s[i] === 0) { m[i] = m[i + 1] = 0; continue; } var a = m[i] / s[i], b = m[i + 1] / s[i], q = a * a + b * b; if (q > 9) { var t = 3 / Math.sqrt(q); m[i] = t * a * s[i]; m[i + 1] = t * b * s[i]; } }
    for (i = 0; i < n - 1; i++) { var dx = (pts[i + 1][0] - pts[i][0]) / 3; d += 'C' + (pts[i][0] + dx) + ',' + (pts[i][1] + m[i] * dx) + ' ' + (pts[i + 1][0] - dx) + ',' + (pts[i + 1][1] - m[i + 1] * dx) + ' ' + pts[i + 1][0] + ',' + pts[i + 1][1]; }
    return d;
  }
  /* A bar with a rounded data end and a square baseline end. dir: up | down | right | left. */
  function barPath(x, y, w, hgt, dir, r) {
    r = Math.max(0, Math.min(r, w / 2, hgt / 2));
    if (w <= 0 || hgt <= 0) return '';
    if (dir === 'up') return 'M' + x + ',' + (y + hgt) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + hgt) + 'Z';
    if (dir === 'down') return 'M' + x + ',' + y + 'V' + (y + hgt - r) + 'Q' + x + ',' + (y + hgt) + ' ' + (x + r) + ',' + (y + hgt) + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + (y + hgt) + ' ' + (x + w) + ',' + (y + hgt - r) + 'V' + y + 'Z';
    if (dir === 'right') return 'M' + x + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + hgt - r) + 'Q' + (x + w) + ',' + (y + hgt) + ' ' + (x + w - r) + ',' + (y + hgt) + 'H' + x + 'Z';
    return 'M' + (x + w) + ',' + y + 'H' + (x + r) + 'Q' + x + ',' + y + ' ' + x + ',' + (y + r) + 'V' + (y + hgt - r) + 'Q' + x + ',' + (y + hgt) + ' ' + (x + r) + ',' + (y + hgt) + 'H' + (x + w) + 'Z';
  }
  function arcPath(cx0, cy0, r0, r1, a0, a1, cr) {
    var big = a1 - a0 > Math.PI ? 1 : 0, P = function (r, a) { return (cx0 + r * Math.cos(a)) + ',' + (cy0 + r * Math.sin(a)); };
    cr = Math.max(0, Math.min(cr || 0, (r1 - r0) / 2, (a1 - a0) * r0 / 2 || cr || 0));
    if (r0 <= 0) return 'M' + cx0 + ',' + cy0 + 'L' + P(r1, a0) + 'A' + r1 + ',' + r1 + ' 0 ' + big + ' 1 ' + P(r1, a1) + 'Z';
    if (!cr) return 'M' + P(r1, a0) + 'A' + r1 + ',' + r1 + ' 0 ' + big + ' 1 ' + P(r1, a1) + 'L' + P(r0, a1) + 'A' + r0 + ',' + r0 + ' 0 ' + big + ' 0 ' + P(r0, a0) + 'Z';
    var o = cr / r1, i = cr / r0;
    return 'M' + P(r1 - cr, a0) + 'Q' + P(r1, a0) + ' ' + P(r1, a0 + o) + 'A' + r1 + ',' + r1 + ' 0 ' + big + ' 1 ' + P(r1, a1 - o) + 'Q' + P(r1, a1) + ' ' + P(r1 - cr, a1)
      + 'L' + P(r0 + cr, a1) + 'Q' + P(r0, a1) + ' ' + P(r0, a1 - i) + 'A' + r0 + ',' + r0 + ' 0 ' + big + ' 0 ' + P(r0, a0 + i) + 'Q' + P(r0, a0) + ' ' + P(r0 + cr, a0) + 'Z';
  }
  /* Fill patterns for the textured variants and the plot backgrounds, inked in the series colour (or the hairline). */
  function chartPattern(id, kind, color, size) {
    size = size || 6;
    var stroke = { stroke: color, strokeWidth: 1, fill: 'none' };
    var body = kind === 'dotted' || kind === 'dots' ? h('circle', { cx: size / 2, cy: size / 2, r: kind === 'dots' ? 0.8 : 1, fill: color })
      : kind === 'grid' ? h('path', Object.assign({ d: 'M' + size + ' 0V' + size + 'H0' }, stroke))
      : kind === 'cross-hatch' ? h('path', Object.assign({ d: 'M0 0L' + size + ' ' + size + 'M' + size + ' 0L0 ' + size }, stroke))
      : kind === 'plus' ? h('path', Object.assign({ d: 'M' + size / 2 + ' ' + (size / 2 - 2) + 'V' + (size / 2 + 2) + 'M' + (size / 2 - 2) + ' ' + size / 2 + 'H' + (size / 2 + 2) }, stroke))
      : kind === 'stripped' ? h('path', { d: 'M0 ' + size + 'L' + size + ' 0', stroke: color, strokeWidth: size / 2.4 })
      : h('path', Object.assign({ d: 'M0 ' + size + 'L' + size + ' 0M-1 1L1 -1M' + (size - 1) + ' ' + (size + 1) + 'L' + (size + 1) + ' ' + (size - 1) }, stroke));
    return h('pattern', { key: id, id: id, width: size, height: size, patternUnits: 'userSpaceOnUse' }, body);
  }
  function seriesGradient(id, s, x1, y1, x2, y2, alphas) {
    var n = Math.max(1, s.stops), stops = [];
    if (alphas) { stops = alphas.map(function (a, j) { return h('stop', { key: j, offset: j / (alphas.length - 1), style: { stopColor: s.color, stopOpacity: a } }); }); }
    else for (var j = 0; j < n; j++) stops.push(h('stop', { key: j, offset: n === 1 ? 0 : j / (n - 1), style: { stopColor: s.stop(j) } }));
    return h('linearGradient', { key: id, id: id, x1: x1, y1: y1, x2: x2, y2: y2 }, stops);
  }
  function glowFilter(id) {
    return h('filter', { key: id, id: id, x: '-20%', y: '-20%', width: '140%', height: '140%' },
      h('feGaussianBlur', { stdDeviation: 4, result: 'b' }), h('feMerge', null, h('feMergeNode', { in: 'b' }), h('feMergeNode', { in: 'SourceGraphic' })));
  }
  /* The frame every chart shares: caption, plot, legend (top or bottom), tooltip and the table view. */
  function ChartFrame(f, plot) {
    var lg = f.legend, entries = f.series || [], show = lg && entries.length && (lg.force || entries.length >= 2);
    var legend = show ? h('ul', { className: cx('ob-chart__legend', 'ob-chart__legend--' + (lg.align || 'left')), 'aria-label': 'Legend' }, entries.map(function (s) {
      var key = h('span', { className: 'ob-chart__key ob-chart__key--' + (lg.variant || s.mark || 'square'), style: { '--ob-key': s.color } });
      var dim = f.selected != null && f.selected !== s.key;
      return h('li', { key: s.key, className: dim ? 'is-dim' : undefined }, lg.isClickable
        ? h('button', { type: 'button', className: 'ob-chart__legend-btn', 'aria-pressed': f.selected === s.key, onClick: function () { f.onSelect(s.key); } }, key, s.label)
        : [key, s.label]);
    })) : null;
    return h('figure', { className: cx('ob-chart', f.className), style: Object.assign({}, f.colorStyle, f.style), 'aria-busy': f.isLoading || undefined },
      f.title || f.description ? h('figcaption', { className: 'ob-chart__head' },
        f.title ? h('div', { className: 'ob-chart__title' }, f.title) : null,
        f.description ? h('div', { className: 'ob-chart__desc' }, f.description) : null) : null,
      show && lg.verticalAlign === 'top' ? legend : null,
      plot,
      show && lg.verticalAlign !== 'top' ? legend : null,
      f.tableRows ? h('div', { className: f.table ? 'ob-chart__table-wrap' : 'ob-chart__sr' }, h('table', { className: 'ob-chart__table' },
        h('thead', null, h('tr', null, f.tableHead.map(function (c, i) { return h('th', { key: i, scope: 'col' }, c); }))),
        h('tbody', null, f.tableRows.map(function (row, i) { return h('tr', { key: i }, row.map(function (c, j) { return h(j ? 'td' : 'th', { key: j, scope: j ? undefined : 'row' }, c); })); })))) : null);
  }
  function ChartTip(p) {
    if (!p.tip) return null;
    var t = p.tip, cfg = p.config || {}, W = p.width || 0, x = t.x > W - 232 ? Math.max(0, t.x - 220) : t.x + 12;
    return h('div', { className: cx('ob-chart__tip', 'ob-chart__tip--' + (cfg.variant || 'default'), 'ob-chart__tip--r-' + (cfg.roundness || 'lg')), role: 'presentation', style: { left: x, top: Math.max(0, t.y - 8) } },
      t.title != null ? h('div', { className: 'ob-chart__tip-title' }, t.title) : null,
      (t.rows || []).map(function (r, i) {
        return h('div', { key: i, className: 'ob-chart__tip-row' }, h('span', { className: 'ob-chart__tip-key', style: { background: r.color } }), h('strong', null, r.value), h('span', null, r.label));
      }));
  }
  function chartKeys(n, hi, set) {
    return function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); set(hi == null ? 0 : (hi + 1) % n); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); set(hi == null ? n - 1 : (hi - 1 + n) % n); }
      else if (e.key === 'Escape') set(null);
    };
  }
  function revealClass(type) { return type && type !== 'none' ? 'ob-chart__reveal ob-chart__reveal--' + type : undefined; }

  /* ---------- Cartesian engine: Area, Line, Bar and Composed share one band scale, ONE y axis and one hover ---------- */
  function CartesianChart(p, kind) {
    var size = useChartWidth(p.width || 560), ref = size[0], W = p.width || size[1], H = p.height || 280;
    var parts = partsOf(p.children), gid = useId().replace(/:/g, '');
    var data = p.data || [], xKey = p.xDataKey || p.xKey || (parts.get('XAxis') || {}).dataKey || 'name', n = data.length;
    var defaults = parts.empty;
    var grid = defaults ? { } : parts.get('Grid'), xAxis = defaults ? {} : parts.get('XAxis'), yAxis = defaults ? {} : parts.get('YAxis');
    var tipCfg = defaults ? (p.tooltip === false ? null : {}) : parts.get('Tooltip');
    var lgCfg = defaults ? (p.legend === false ? null : {}) : parts.get('Legend');
    /* series parts in order; with none, one per config key */
    var marks = parts.all.filter(function (x) { return x.name === 'Area' || x.name === 'Line' || x.name === 'Bar'; });
    if (!marks.length) marks = Object.keys(p.config || {}).map(function (k) {
      var t = kind === 'composed' ? (({ bar: 'Bar', line: 'Line', area: 'Area' })[(p.config[k] || {}).type] || 'Bar') : ({ area: 'Area', line: 'Line', bar: 'Bar' })[kind];
      return { name: t, props: { dataKey: k, variant: p.variant, strokeVariant: (p.config[k] || {}).dashed ? 'dashed' : undefined } };
    });
    var cols = chartColors(p.config, marks.map(function (m) { return m.props.dataKey; }));
    var series = cols.series.map(function (s, i) { var m = marks[i]; return Object.assign(s, { kind: m.name.toLowerCase(), cfg: m.props, sub: subParts(m.props), mark: m.name === 'Line' ? 'horizontal-bar' : undefined }); });
    var sel = useSelection(p, 'defaultSelectedDataKey'), selected = sel[0];
    var hover = useState(tipCfg && tipCfg.defaultIndex != null ? tipCfg.defaultIndex : null), hi = hover[0];
    var horizontal = p.layout === 'horizontal';
    var stackType = p.stackType || (p.stacked ? 'stacked' : 'default'), stacked = stackType !== 'default', expanded = stackType === 'expanded' || stackType === 'percent';
    /* values, stacked baselines, expanded shares */
    var totals = data.map(function (d) { return series.reduce(function (a, s) { return a + Math.abs(+d[s.key] || 0); }, 0) || 1; });
    var base = data.map(function () { return { pos: 0, neg: 0 }; }), layers = {};
    series.forEach(function (s) {
      layers[s.key] = data.map(function (d, i) {
        var v = +d[s.key] || 0; if (expanded) v = v / totals[i];
        if (!stacked || s.kind === 'line') return [0, v];
        var b = base[i], from = v >= 0 ? b.pos : b.neg; if (v >= 0) b.pos += v; else b.neg += v; return [from, from + v];
      });
    });
    var lo = 0, hv = 0;
    series.forEach(function (s) { layers[s.key].forEach(function (l) { lo = Math.min(lo, l[0], l[1]); hv = Math.max(hv, l[0], l[1]); }); });
    if (yAxis && yAxis.domain) { lo = yAxis.domain[0] != null ? yAxis.domain[0] : lo; hv = yAxis.domain[1] != null ? yAxis.domain[1] : hv; }
    var ticks = expanded ? [0, 0.25, 0.5, 0.75, 1] : niceTicks(lo, hv, (yAxis && yAxis.tickCount) || 5), t0 = ticks[0], t1 = ticks[ticks.length - 1];
    var vfmt = chartFormat(p.valueFormatter, Math.max(Math.abs(t0), Math.abs(t1)));
    var yfmt = (yAxis && yAxis.tickFormatter) || (expanded ? function (v) { return Math.round(v * 100) + '%'; } : vfmt);
    var xfmt = (xAxis && xAxis.tickFormatter) || function (v) { return v; };
    var showY = !!yAxis && !yAxis.hide, showX = !!xAxis && !xAxis.hide;
    var tickW = Math.max.apply(null, ticks.map(function (t) { return String(yfmt(t)).length; })) * 7 + 12;
    var catW = horizontal ? Math.min(140, Math.max.apply(null, data.map(function (d) { return String(xfmt(d[xKey])).length; }).concat([2])) * 7 + 12) : 0;
    var m = { top: 12, right: horizontal ? 16 : 12, bottom: horizontal ? (showY ? 24 : 6) : (showX ? 28 : 6), left: horizontal ? (showX ? catW : 6) : (showY ? tickW : 8) };
    var iw = Math.max(10, W - m.left - m.right), ih = Math.max(10, H - m.top - m.bottom);
    var band = (horizontal ? ih : iw) / Math.max(1, n);
    var val = function (v) { return horizontal ? m.left + (v - t0) / (t1 - t0) * iw : m.top + ih - (v - t0) / (t1 - t0) * ih; };
    var cat = function (i) { return (horizontal ? m.top : m.left) + band * (i + 0.5); };
    var zero = val(Math.max(t0, Math.min(0, t1)));
    var bars = series.filter(function (s) { return s.kind === 'bar'; });
    var groups = stacked ? 1 : Math.max(1, bars.length), gap = p.barGap != null ? p.barGap : 2;
    var catGap = p.barCategoryGap != null ? (typeof p.barCategoryGap === 'string' ? parseFloat(p.barCategoryGap) / 100 : p.barCategoryGap / band) : 0.28;
    var barSize = Math.max(2, Math.min(p.barSize || 24, (band * (1 - catGap) - gap * (groups - 1)) / groups));
    var curveOf = function (s) { return s.cfg.curveType || p.curveType || 'monotone'; };
    var defs = [], under = [], mk = [], over = [];
    /* background pattern, grid, axes */
    if (p.backgroundVariant) { defs.push(chartPattern(gid + 'bg', p.backgroundVariant, 'var(--ob-chart-grid)', 12)); under.push(h('rect', { key: 'bg', x: m.left, y: m.top, width: iw, height: ih, fill: 'url(#' + gid + 'bg)' })); }
    if (grid) {
      if (grid.horizontal !== false) ticks.forEach(function (t, i) { var v = val(t); under.push(horizontal ? h('line', { key: 'g' + i, className: 'ob-chart__grid', x1: v, x2: v, y1: m.top, y2: m.top + ih }) : h('line', { key: 'g' + i, className: 'ob-chart__grid', x1: m.left, x2: m.left + iw, y1: v, y2: v })); });
      if (grid.vertical) data.forEach(function (d, i) { var c = cat(i); under.push(horizontal ? h('line', { key: 'v' + i, className: 'ob-chart__grid', x1: m.left, x2: m.left + iw, y1: c, y2: c }) : h('line', { key: 'v' + i, className: 'ob-chart__grid', x1: c, x2: c, y1: m.top, y2: m.top + ih })); });
    }
    if (showY) ticks.forEach(function (t, i) { var v = val(t); under.push(horizontal ? h('text', { key: 'y' + i, className: 'ob-chart__tick', x: v, y: m.top + ih + 16, textAnchor: 'middle' }, yfmt(t)) : h('text', { key: 'y' + i, className: 'ob-chart__tick', x: m.left - 8, y: v, dy: '0.32em', textAnchor: 'end' }, yfmt(t))); });
    var every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(horizontal ? ih / 18 : iw / 56))));
    if (showX) data.forEach(function (d, i) {
      if (i % every) return;
      under.push(horizontal ? h('text', { key: 'x' + i, className: 'ob-chart__tick ob-chart__tick--cat', x: m.left - 8, y: cat(i), dy: '0.32em', textAnchor: 'end' }, xfmt(d[xKey]))
        : h('text', { key: 'x' + i, className: 'ob-chart__tick ob-chart__tick--cat', x: cat(i), y: m.top + ih + 18, textAnchor: 'middle' }, xfmt(d[xKey])));
    });
    under.push(horizontal ? h('line', { key: 'base', className: 'ob-chart__axis', x1: zero, x2: zero, y1: m.top, y2: m.top + ih }) : h('line', { key: 'base', className: 'ob-chart__axis', x1: m.left, x2: m.left + iw, y1: zero, y2: zero }));
    if (hi != null && bars.length && (!tipCfg || tipCfg.cursor !== false)) { var hb = cat(hi) - band / 2; under.push(horizontal ? h('rect', { key: 'wash', className: 'ob-chart__wash', x: m.left, y: hb, width: iw, height: band }) : h('rect', { key: 'wash', className: 'ob-chart__wash', x: hb, y: m.top, width: band, height: ih })); }
    var dimOf = function (s) { return selected != null && selected !== s.key ? ' is-dim' : ''; };
    var pick = function (s) { return s.cfg.isClickable ? function () { sel[1](s.key); } : undefined; };
    /* areas */
    series.forEach(function (s) {
      if (s.kind !== 'area') return;
      var v = s.cfg.variant || 'gradient', curve = curveOf(s), fid = gid + 'a' + s.i, fill;
      var top = layers[s.key].map(function (l, i) { return [cat(i), val(l[1])]; }), bot = layers[s.key].map(function (l, i) { return [cat(i), val(l[0])]; });
      var d = stacked ? curvePath(top, curve) + 'L' + curvePath(bot.slice().reverse(), curve).slice(1) + 'Z' : curvePath(top, curve) + 'L' + top[top.length - 1][0] + ',' + zero + 'L' + top[0][0] + ',' + zero + 'Z';
      if (v === 'gradient' || v === 'gradient-reverse') { defs.push(seriesGradient(fid, s, 0, 0, 0, 1, v === 'gradient' ? [0.28, 0] : [0, 0.28])); fill = 'url(#' + fid + ')'; }
      else if (v === 'dotted' || v === 'lines' || v === 'hatched') { defs.push(chartPattern(fid, v === 'lines' ? 'lines' : v === 'hatched' ? 'cross-hatch' : 'dotted', s.color, v === 'dotted' ? 5 : 6)); fill = 'url(#' + fid + ')'; }
      else fill = s.color;
      mk.push(h('path', { key: 'af' + s.i, d: d, fill: fill, fillOpacity: v === 'solid' ? (s.cfg.fillOpacity != null ? s.cfg.fillOpacity : 0.1) : v === 'dotted' || v === 'lines' || v === 'hatched' ? 0.5 : 1, className: 'ob-chart__area' + dimOf(s), onClick: pick(s) }));
    });
    /* bars */
    var bi = 0;
    series.forEach(function (s) {
      if (s.kind !== 'bar') return;
      var gi = stacked ? 0 : bi++, v = s.cfg.variant || 'default', r = s.cfg.radius != null ? s.cfg.radius : p.barRadius != null ? p.barRadius : 4, fid = gid + 'b' + s.i, fill = s.color, buf = gid + 'bb' + s.i;
      if (v === 'hatched' || v === 'stripped') { defs.push(chartPattern(fid, v === 'hatched' ? 'lines' : 'stripped', s.color, v === 'hatched' ? 5 : 8)); fill = 'url(#' + fid + ')'; }
      else if (v === 'gradient') { defs.push(s.stops > 1 ? seriesGradient(fid, s, horizontal ? 0 : 0, horizontal ? 0 : 1, horizontal ? 1 : 0, 0) : seriesGradient(fid, s, horizontal ? 1 : 0, 0, 0, horizontal ? 0 : 1, [1, 0.35])); fill = 'url(#' + fid + ')'; }
      else if (v === 'duotone' || v === 'duotone-reverse') {
        var a = v === 'duotone' ? [1, 1, 0.55, 0.55] : [0.55, 0.55, 1, 1];
        defs.push(h('linearGradient', { key: fid, id: fid, x1: 0, y1: 0, x2: horizontal ? 0 : 1, y2: horizontal ? 1 : 0 }, [0, 0.5, 0.5, 1].map(function (o, j) { return h('stop', { key: j, offset: o, style: { stopColor: s.color, stopOpacity: a[j] } }); })));
        fill = 'url(#' + fid + ')';
      } else if (s.stops > 1) { defs.push(seriesGradient(fid, s, 0, horizontal ? 0 : 1, horizontal ? 1 : 0, 0)); fill = 'url(#' + fid + ')'; }
      if (s.cfg.bufferBar) defs.push(chartPattern(buf, 'lines', s.color, 5));
      if (s.cfg.glowing) defs.push(glowFilter(gid + 'gl' + s.i));
      layers[s.key].forEach(function (l, i) {
        var la = val(l[0]), lb = val(l[1]), off = -((groups * barSize + gap * (groups - 1)) / 2) + gi * (barSize + gap);
        var isTop = !stacked || bars.every(function (o) { var ol = layers[o.key][i]; return o === s || (l[1] >= 0 ? ol[1] <= l[1] || ol[1] < 0 : ol[1] >= l[1] || ol[1] > 0); });
        var len = Math.abs(lb - la) - (stacked && !isTop ? 2 : 0), c = cat(i) + off, d;
        if (len <= 0) return;
        if (horizontal) { var x0 = Math.min(la, lb); d = barPath(l[1] >= l[0] ? x0 : x0 + (stacked && !isTop ? 2 : 0), c, len, barSize, l[1] >= l[0] ? 'right' : 'left', isTop ? r : 0); }
        else { var y0 = Math.min(la, lb); d = barPath(c, l[1] >= l[0] ? y0 + (stacked && !isTop ? 2 : 0) : y0, barSize, len, l[1] >= l[0] ? 'up' : 'down', isTop ? r : 0); }
        var bufferThis = s.cfg.bufferBar && i === n - 1, dim = s.cfg.enableHoverHighlight && hi != null && hi !== i;
        mk.push(h('path', { key: 'b' + s.i + '-' + i, d: d, fill: bufferThis ? 'url(#' + buf + ')' : fill, filter: s.cfg.glowing ? 'url(#' + gid + 'gl' + s.i + ')' : undefined, className: 'ob-chart__bar' + (hi === i ? ' is-on' : '') + (dim ? ' is-faint' : '') + dimOf(s), onClick: pick(s) }));
      });
    });
    /* lines and area outlines, then their dots */
    var dotOf = function (s, q, i, active) {
      var dv = active ? ((s.sub.active && s.sub.active.variant) || 'default') : (s.sub.dot && s.sub.dot.variant) || (p.dots ? 'default' : 'none');
      if (dv === 'none') return null;
      var rr = active ? 5 : 4, cls = 'ob-chart__dot ob-chart__dot--' + dv;
      return h('g', { key: (active ? 'ad' : 'd') + s.i + '-' + i },
        dv === 'ping' ? h('circle', { className: 'ob-chart__ping', cx: q[0], cy: q[1], r: rr, fill: s.color }) : null,
        h('circle', { className: cls, cx: q[0], cy: q[1], r: rr, fill: dv === 'border' ? 'var(--ob-chart-surface)' : s.color, style: dv === 'border' ? { stroke: s.color } : dv === 'colored-border' ? { stroke: s.color, strokeOpacity: 0.35 } : undefined }));
    };
    series.forEach(function (s) {
      if (s.kind === 'bar') return;
      var pts = layers[s.key].map(function (l, i) { return [cat(i), val(l[1])]; }), sv = s.cfg.strokeVariant || 'solid', fid = gid + 'l' + s.i;
      var stroke = s.color; if (s.stops > 1) { defs.push(seriesGradient(fid, s, 0, 0, 1, 0)); stroke = 'url(#' + fid + ')'; }
      if (s.cfg.glowing || s.cfg.glow) defs.push(glowFilter(gid + 'lg' + s.i));
      var buffer = s.cfg.enableBufferLine && pts.length > 2, main = buffer ? pts.slice(0, -1) : pts;
      mk.push(h('path', { key: 'l' + s.i, d: curvePath(main, curveOf(s)), className: 'ob-chart__line' + (sv === 'animated-dashed' ? ' ob-chart__line--march' : '') + dimOf(s), stroke: stroke, strokeWidth: s.cfg.strokeWidth || 2, strokeDasharray: sv === 'solid' ? undefined : '5 5', filter: s.cfg.glowing || s.cfg.glow ? 'url(#' + gid + 'lg' + s.i + ')' : undefined, onClick: pick(s) }));
      if (buffer) mk.push(h('path', { key: 'lb' + s.i, d: curvePath(pts.slice(-2), 'linear'), className: 'ob-chart__line' + dimOf(s), stroke: stroke, strokeWidth: s.cfg.strokeWidth || 2, strokeDasharray: '3 4' }));
      pts.forEach(function (q, i) { var d0 = i === hi ? dotOf(s, q, i, true) : dotOf(s, q, i, false); if (d0) over.push(d0); });
      if (p.endLabels) { var e = pts[pts.length - 1]; over.push(h('text', { key: 'e' + s.i, className: 'ob-chart__label', x: e[0] + 8, y: e[1], dy: '0.32em' }, vfmt(data[n - 1][s.key]))); }
    });
    if (hi != null && !bars.length && (!tipCfg || tipCfg.cursor !== false)) under.push(h('line', { key: 'xh', className: 'ob-chart__cross', x1: cat(hi), x2: cat(hi), y1: m.top, y2: m.top + ih }));
    var move = function (e) { var rect = e.currentTarget.getBoundingClientRect(), pos = horizontal ? e.clientY - rect.top - m.top : e.clientX - rect.left - m.left; hover[1](Math.max(0, Math.min(n - 1, Math.floor(pos / band)))); };
    var tip = hi == null || !tipCfg || !data[hi] ? null : {
      x: horizontal ? m.left + iw * 0.6 : cat(hi), y: horizontal ? cat(hi) : m.top, title: xfmt(data[hi][xKey]),
      rows: series.map(function (s) { return { color: s.color, label: s.label, value: vfmt(data[hi][s.key]) }; })
    };
    var label = p.ariaLabel || p.title || (series.map(function (s) { return s.label; }).join(', ') + ' by ' + xKey);
    return ChartFrame({ className: p.className, style: p.style, colorStyle: cols.style, title: p.title, description: p.description, isLoading: p.isLoading,
      legend: lgCfg, series: series, selected: selected, onSelect: sel[1], table: p.table,
      tableHead: [xKey].concat(series.map(function (s) { return s.label; })),
      tableRows: data.map(function (d) { return [xfmt(d[xKey])].concat(series.map(function (s) { return vfmt(d[s.key]); })); }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': label, tabIndex: 0, onPointerMove: move, onPointerLeave: function () { hover[1](tipCfg && tipCfg.defaultIndex != null ? tipCfg.defaultIndex : null); }, onKeyDown: chartKeys(n, hi, hover[1]), onBlur: function () { hover[1](null); } },
          h('defs', null, defs), under, h('g', { className: revealClass(p.animationType || 'left-to-right') }, mk, over)),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  function AreaChart(p) { return CartesianChart(p, 'area'); }
  function LineChart(p) { return CartesianChart(p, 'line'); }
  function BarChart(p) { return CartesianChart(p, 'bar'); }
  function ComposedChart(p) { return CartesianChart(p, 'composed'); }
  [AreaChart, LineChart, BarChart, ComposedChart].forEach(function (C) {
    Object.assign(C, { Grid: PGrid, XAxis: PXAxis, YAxis: PYAxis, Tooltip: PTooltip, Legend: PLegend, Dot: PDot, ActiveDot: PActiveDot });
  });
  AreaChart.Area = PArea; LineChart.Line = PLine; BarChart.Bar = PBar;
  ComposedChart.Bar = PBar; ComposedChart.Line = PLine; ComposedChart.Area = PArea;

  /* ---------- Radar: one spoke per row, series as polygons on a shared radial scale ---------- */
  function RadarChart(p) {
    var size = useChartWidth(p.width || 360), ref = size[0], W = p.width || size[1], H = p.height || 320, gid = useId().replace(/:/g, '');
    var parts = partsOf(p.children), defaults = parts.empty;
    var data = p.data || [], aKey = p.angleKey || p.xDataKey || 'name', n = data.length;
    var rp = parts.list('Radar'); if (!rp.length) rp = Object.keys(p.config || {}).map(function (k) { return { dataKey: k, variant: p.variant }; });
    var cols = chartColors(p.config, rp.map(function (r) { return r.dataKey; }));
    var series = cols.series.map(function (s, i) { return Object.assign(s, { cfg: rp[i], sub: subParts(rp[i]) }); });
    var grid = defaults ? {} : parts.get('Grid'), tipCfg = defaults ? {} : parts.get('Tooltip'), lgCfg = defaults ? {} : parts.get('Legend');
    var sel = useSelection(p, 'defaultSelectedDataKey'), selected = sel[0];
    var hover = useState(tipCfg && tipCfg.defaultIndex != null ? tipCfg.defaultIndex : null), hi = hover[0];
    var max = p.max || 0; series.forEach(function (s) { data.forEach(function (d) { max = Math.max(max, +d[s.key] || 0); }); });
    var ticks = niceTicks(0, max, 4); max = ticks[ticks.length - 1];
    var fmt = chartFormat(p.valueFormatter, max), cx0 = W / 2, cy0 = H / 2, rad = Math.max(10, Math.min(W, H) / 2 - 36);
    var ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); };
    var pt = function (i, v) { return [cx0 + Math.cos(ang(i)) * rad * v / max, cy0 + Math.sin(ang(i)) * rad * v / max]; };
    var defs = [], marks = [];
    if (p.backgroundVariant) { defs.push(chartPattern(gid + 'bg', p.backgroundVariant, 'var(--ob-chart-grid)', 12)); marks.push(h('circle', { key: 'bg', cx: cx0, cy: cy0, r: rad, fill: 'url(#' + gid + 'bg)' })); }
    if (grid) ticks.slice(1).forEach(function (t, ti) {
      marks.push(grid.gridType === 'circle' ? h('circle', { key: 'g' + ti, className: 'ob-chart__grid', cx: cx0, cy: cy0, r: rad * t / max, fill: 'none' })
        : h('polygon', { key: 'g' + ti, className: 'ob-chart__grid', fill: 'none', points: data.map(function (d, i) { return pt(i, t).join(','); }).join(' ') }));
    });
    data.forEach(function (d, i) {
      var e = pt(i, max), l = pt(i, max * 1.12);
      if (grid) marks.push(h('line', { key: 's' + i, className: hi === i ? 'ob-chart__cross' : 'ob-chart__grid', x1: cx0, y1: cy0, x2: e[0], y2: e[1] }));
      marks.push(h('text', { key: 'a' + i, className: 'ob-chart__tick ob-chart__tick--cat', x: l[0], y: l[1], dy: '0.32em', textAnchor: Math.abs(l[0] - cx0) < 4 ? 'middle' : l[0] > cx0 ? 'start' : 'end' }, d[aKey]));
    });
    series.forEach(function (s) {
      var pts = data.map(function (d, i) { return pt(i, +d[s.key] || 0); }), lines = s.cfg.variant === 'lines', fid = gid + 'r' + s.i;
      var fill = s.color; if (s.stops > 1) { defs.push(seriesGradient(fid, s, 0, 0, 1, 1)); fill = 'url(#' + fid + ')'; }
      if (s.cfg.isGlowing) defs.push(glowFilter(gid + 'rg' + s.i));
      marks.push(h('polygon', { key: 'p' + s.i, className: 'ob-chart__radar' + (selected != null && selected !== s.key ? ' is-dim' : ''), points: pts.map(function (q) { return q.join(','); }).join(' '), fill: lines ? 'none' : fill, fillOpacity: s.cfg.fillOpacity != null ? s.cfg.fillOpacity : 0.12, stroke: s.color, strokeWidth: 2, strokeLinejoin: 'round', filter: s.cfg.isGlowing ? 'url(#' + gid + 'rg' + s.i + ')' : undefined, onClick: s.cfg.isClickable ? function () { sel[1](s.key); } : undefined }));
      var dv = (s.sub.dot && s.sub.dot.variant) || (p.dots ? 'default' : 'none');
      pts.forEach(function (q, i) {
        var v = i === hi ? ((s.sub.active && s.sub.active.variant) || 'default') : dv; if (v === 'none') return;
        marks.push(h('circle', { key: 'd' + s.i + '-' + i, className: 'ob-chart__dot ob-chart__dot--' + v, cx: q[0], cy: q[1], r: i === hi ? 5 : 4, fill: v === 'border' ? 'var(--ob-chart-surface)' : s.color, style: v === 'border' ? { stroke: s.color } : v === 'colored-border' ? { stroke: s.color, strokeOpacity: 0.35 } : undefined }));
      });
    });
    var move = function (e) { var rect = e.currentTarget.getBoundingClientRect(), a = Math.atan2(e.clientY - rect.top - cy0, e.clientX - rect.left - cx0) + Math.PI / 2; hover[1](((Math.round(a / (2 * Math.PI / n)) % n) + n) % n); };
    var tq = hi == null ? null : pt(hi, max * 0.6);
    var tip = hi == null || !tipCfg ? null : { x: tq[0], y: tq[1], title: data[hi][aKey], rows: series.map(function (s) { return { color: s.color, label: s.label, value: fmt(data[hi][s.key]) }; }) };
    return ChartFrame({ className: p.className, style: p.style, colorStyle: cols.style, title: p.title, description: p.description, isLoading: p.isLoading, legend: lgCfg, series: series, selected: selected, onSelect: sel[1], table: p.table,
      tableHead: [aKey].concat(series.map(function (s) { return s.label; })), tableRows: data.map(function (d) { return [d[aKey]].concat(series.map(function (s) { return fmt(d[s.key]); })); }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || p.title || 'Radar chart', tabIndex: 0, onPointerMove: move, onPointerLeave: function () { hover[1](null); }, onKeyDown: chartKeys(n, hi, hover[1]), onBlur: function () { hover[1](null); } }, h('defs', null, defs), h('g', { className: revealClass(p.animationType || 'center-out') }, marks)),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  Object.assign(RadarChart, { Radar: PRadar, Grid: PGrid, Dot: PDot, ActiveDot: PActiveDot, Tooltip: PTooltip, Legend: PLegend });

  /* ---------- Pie / donut: parts of one whole; a 2px surface gap between sectors ---------- */
  /* The centre figure shrinks to fit the hole: about 0.58em a character, within 80% of the inner diameter. */
  function centerSize(value, r0) { var len = String(value == null ? '' : value).length || 1; return Math.max(12, Math.min(28, (r0 * 1.6) / (len * 0.58))); }
  function radiusOf(v, full, fallback) { if (v == null) return fallback; if (typeof v === 'string' && v.slice(-1) === '%') return full * parseFloat(v) / 100; return +v; }
  function PieChart(p) {
    var size = useChartWidth(p.width || 320), ref = size[0], W = p.width || size[1], H = p.height || 280, gid = useId().replace(/:/g, '');
    var parts = partsOf(p.children), defaults = parts.empty;
    var pie = parts.get('Pie') || { innerRadius: p.innerRadius != null ? p.innerRadius : '60%' }, labelCfg = parts.get('Label') || (p.labels ? {} : null), center = parts.get('Center') || (p.centerLabel || p.centerValue != null ? { value: p.centerValue, label: p.centerLabel } : null);
    var tipCfg = defaults ? {} : parts.get('Tooltip'), lgCfg = defaults ? {} : parts.get('Legend');
    var nKey = p.nameKey || 'name', vKey = p.dataKey || p.valueKey || 'value', data = (p.data || []).filter(function (d) { return +d[vKey] > 0; });
    var cols = chartColors(p.config, data.map(function (d) { return d[nKey]; })), series = cols.series;
    var sel = useSelection(p, 'defaultSelectedSector'), selected = sel[0];
    var hover = useState(tipCfg && tipCfg.defaultIndex != null ? tipCfg.defaultIndex : null), hi = hover[0];
    var total = data.reduce(function (a, d) { return a + (+d[vKey]); }, 0) || 1, fmt = chartFormat(p.valueFormatter, total);
    var full = Math.max(10, Math.min(W, H) / 2 - 8), r1 = radiusOf(pie.outerRadius, full, full), r0 = radiusOf(pie.innerRadius != null ? pie.innerRadius : '60%', full, 0), cx0 = W / 2, cy0 = H / 2;
    var start = (pie.startAngle != null ? pie.startAngle : -90) * Math.PI / 180, end = (pie.endAngle != null ? pie.endAngle : (pie.startAngle != null ? pie.startAngle : -90) + 360) * Math.PI / 180;
    var gapA = data.length > 1 ? (pie.paddingAngle != null ? pie.paddingAngle * Math.PI / 180 : 2 / r1) : 0, a = start, defs = [], marks = [];
    var glowing = pie.glowingSectors || [];
    data.forEach(function (d, i) {
      var s = series[i], sweep = (+d[vKey]) / total * (end - start), a0 = a + gapA / 2, a1 = a + sweep - gapA / 2; a += sweep;
      if (a1 - a0 < 0.0001) return;
      var fill = s.color, fid = gid + 'p' + i;
      if (pie.variant === 'gradient') { defs.push(s.stops > 1 ? seriesGradient(fid, s, 0, 0, 1, 1) : seriesGradient(fid, s, 0, 0, 1, 1, [1, 0.6])); fill = 'url(#' + fid + ')'; }
      if (glowing.indexOf(s.key) >= 0) defs.push(glowFilter(gid + 'pg' + i));
      var grow = i === hi ? 4 : 0;
      marks.push(h('path', { key: i, className: 'ob-chart__slice' + (i === hi ? ' is-on' : '') + (selected != null && selected !== s.key ? ' is-dim' : ''), d: arcPath(cx0, cy0, r0, r1 + grow, a0, Math.min(a1, a0 + 2 * Math.PI - 0.0001), pie.cornerRadius), fill: fill, filter: glowing.indexOf(s.key) >= 0 ? 'url(#' + gid + 'pg' + i + ')' : undefined,
        onPointerEnter: function () { hover[1](i); }, onClick: pie.isClickable ? function () { sel[1](s.key); } : undefined }));
      if (labelCfg && sweep > 0.32) {
        var mid = (a0 + a1) / 2, outside = labelCfg.position === 'outside', lr = outside ? r1 + 14 : r0 ? (r0 + r1) / 2 : r1 * 0.62;
        var txt = labelCfg.dataKey === nKey || labelCfg.type === 'name' ? s.label : labelCfg.type === 'value' ? fmt(d[vKey]) : Math.round(+d[vKey] / total * 100) + '%';
        marks.push(h('text', { key: 'l' + i, className: outside ? 'ob-chart__tick' : 'ob-chart__inlabel' + (i === 1 ? ' ob-chart__inlabel--ink' : ''), x: cx0 + lr * Math.cos(mid), y: cy0 + lr * Math.sin(mid), dy: '0.32em', textAnchor: outside ? (Math.cos(mid) > 0.2 ? 'start' : Math.cos(mid) < -0.2 ? 'end' : 'middle') : 'middle' }, txt));
      }
    });
    if (center && r0 > 24) {
      var cvText = center.value != null ? center.value : fmt(total); marks.push(h('text', { key: 'cv', className: 'ob-chart__center-value', x: cx0, y: cy0, dy: center.label ? '-0.1em' : '0.32em', textAnchor: 'middle', style: { fontSize: centerSize(cvText, r0) } }, cvText));
      if (center.label) marks.push(h('text', { key: 'cl', className: 'ob-chart__center-label', x: cx0, y: cy0 + 18, textAnchor: 'middle' }, center.label));
    }
    var tip = hi == null || !tipCfg || !data[hi] ? null : { x: cx0 + r1 * 0.3, y: cy0 - r1 * 0.2, title: series[hi].label, rows: [{ color: series[hi].color, label: Math.round(+data[hi][vKey] / total * 1000) / 10 + '%', value: fmt(data[hi][vKey]) }] };
    return ChartFrame({ className: p.className, style: p.style, colorStyle: cols.style, title: p.title, description: p.description, isLoading: p.isLoading, legend: lgCfg, series: series, selected: selected, onSelect: sel[1], table: p.table,
      tableHead: [nKey, vKey, 'Share'], tableRows: data.map(function (d, i) { return [series[i].label, fmt(d[vKey]), Math.round(+d[vKey] / total * 1000) / 10 + '%']; }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || p.title || 'Pie chart', tabIndex: 0, onPointerLeave: function () { hover[1](null); }, onKeyDown: chartKeys(data.length, hi, hover[1]), onBlur: function () { hover[1](null); } }, h('defs', null, defs), h('g', { className: revealClass(p.animationType || 'center-out') }, marks)),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  Object.assign(PieChart, { Pie: PPie, Label: PLabel, Center: PCenter, Tooltip: PTooltip, Legend: PLegend });

  /* ---------- Radial: each row a ring filling toward max on a lighter track; 'full' or 'semi' ---------- */
  function RadialChart(p) {
    var size = useChartWidth(p.width || 320), ref = size[0], W = p.width || size[1], semi = p.variant === 'semi' || p.sweep === 'half', H = p.height || (semi ? 200 : 280), gid = useId().replace(/:/g, '');
    var parts = partsOf(p.children), defaults = parts.empty;
    var bar = parts.get('RadialBar') || { showBackground: true }, center = parts.get('Center') || (p.centerLabel || p.centerValue != null ? { value: p.centerValue, label: p.centerLabel } : null);
    var tipCfg = defaults ? {} : parts.get('Tooltip'), lgCfg = defaults ? {} : parts.get('Legend');
    var nKey = p.nameKey || 'name', vKey = bar.dataKey || p.dataKey || p.valueKey || 'value', data = p.data || [];
    var cols = chartColors(p.config, data.map(function (d) { return d[nKey]; })), series = cols.series;
    var sel = useSelection(p, 'defaultSelectedDataKey'), selected = sel[0];
    var hover = useState(null), hi = hover[0];
    var max = p.max || Math.max.apply(null, data.map(function (d) { return +d[vKey] || 0; }).concat([1])), fmt = chartFormat(p.valueFormatter, max);
    var cx0 = W / 2, cy0 = semi ? H - 16 : H / 2, full = Math.max(12, (semi ? Math.min(W / 2, H - 24) : Math.min(W, H) / 2) - 8);
    var outer = radiusOf(p.outerRadius, full, full), inner = radiusOf(p.innerRadius, full, Math.max(0, outer - data.length * 16 - 8));
    var gap = 6, thick = bar.barSize || Math.max(4, Math.min(14, (outer - inner - gap * (data.length - 1)) / Math.max(1, data.length)));
    var A0 = semi ? Math.PI : -Math.PI / 2, SW = semi ? Math.PI : 2 * Math.PI - 0.0001, round = bar.cornerRadius == null || bar.cornerRadius > 0, defs = [], marks = [];
    data.forEach(function (d, i) {
      var s = series[i], r1 = outer - i * (thick + gap), r0 = r1 - thick, rm = (r0 + r1) / 2; if (r0 <= 2) return;
      var f = Math.max(0, Math.min(1, (+d[vKey] || 0) / max)), color = s.color;
      if (s.stops > 1) { defs.push(seriesGradient(gid + 'q' + i, s, 0, 0, 1, 0)); color = 'url(#' + gid + 'q' + i + ')'; }
      var ring = function (a0, a1, cls, stroke) { return h('path', { key: cls + i, className: cls, d: 'M' + (cx0 + rm * Math.cos(a0)) + ',' + (cy0 + rm * Math.sin(a0)) + 'A' + rm + ',' + rm + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx0 + rm * Math.cos(a1)) + ',' + (cy0 + rm * Math.sin(a1)), fill: 'none', stroke: stroke, strokeWidth: thick, strokeLinecap: round ? 'round' : 'butt', onPointerEnter: function () { hover[1](i); }, onClick: bar.isClickable ? function () { sel[1](s.key); } : undefined }); };
      if (bar.showBackground !== false) marks.push(ring(A0, A0 + SW, 'ob-chart__track', 'var(--ob-chart-track)'));
      if (f > 0) marks.push(ring(A0, A0 + SW * f, 'ob-chart__ring' + (i === hi ? ' is-on' : '') + (selected != null && selected !== s.key ? ' is-dim' : ''), color));
    });
    if (center) {
      marks.push(h('text', { key: 'cv', className: 'ob-chart__center-value', x: cx0, y: semi ? cy0 - 8 : cy0, dy: semi ? 0 : (center.label ? '-0.1em' : '0.32em'), textAnchor: 'middle', style: { fontSize: centerSize(center.value, semi ? outer - data.length * (thick + gap) + gap : inner) } }, center.value));
      if (center.label) marks.push(h('text', { key: 'cl', className: 'ob-chart__center-label', x: cx0, y: semi ? cy0 + 10 : cy0 + 18, textAnchor: 'middle' }, center.label));
    }
    var tip = hi == null || !tipCfg || !data[hi] ? null : { x: cx0 + outer * 0.2, y: semi ? cy0 - outer : cy0 - outer * 0.6, title: series[hi].label, rows: [{ color: series[hi].color, label: 'of ' + fmt(max), value: fmt(data[hi][vKey]) }] };
    return ChartFrame({ className: p.className, style: p.style, colorStyle: cols.style, title: p.title, description: p.description, isLoading: p.isLoading, legend: lgCfg, series: series, selected: selected, onSelect: sel[1], table: p.table,
      tableHead: [nKey, vKey, 'Max'], tableRows: data.map(function (d, i) { return [series[i].label, fmt(d[vKey]), fmt(max)]; }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || p.title || 'Radial chart', tabIndex: 0, onPointerLeave: function () { hover[1](null); }, onKeyDown: chartKeys(data.length, hi, hover[1]), onBlur: function () { hover[1](null); } }, h('defs', null, defs), h('g', { className: revealClass(p.animationType || 'center-out') }, marks)),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  Object.assign(RadialChart, { RadialBar: PRadialBar, Center: PCenter, Tooltip: PTooltip, Legend: PLegend });

  /* ---------- Sankey: weighted flows between stages ----------
     Columns by longest path ('justify' pulls sinks to the last column). First-column nodes take the chart slots and every
     later node inherits the colour of its largest inflow, so a flow keeps its identity across stages. */
  function SankeyChart(p) {
    var size = useChartWidth(p.width || 640), ref = size[0], W = p.width || size[1], H = p.height || 320, gid = useId().replace(/:/g, '');
    var parts = partsOf(p.children), defaults = parts.empty;
    var nodeCfg = parts.get('Node') || {}, labelCfg = defaults ? { showValues: true } : parts.get('NodeLabel'), linkCfg = parts.get('Link') || {}, tipCfg = defaults ? {} : parts.get('Tooltip');
    var src = p.data || { nodes: p.nodes, links: p.links }, cfg = p.config || {};
    var sel = useSelection(p, 'defaultSelectedNode'), selected = sel[0];
    var hover = useState(null), hi = hover[0];
    var nodes = (src.nodes || []).map(function (n, i) { var id = n.id != null ? n.id : n.name != null ? n.name : i; return { id: id, label: (cfg[id] && cfg[id].label) || n.label || n.name || id, i: i, inL: [], outL: [] }; });
    var byId = {}; nodes.forEach(function (n) { byId[n.id] = n; });
    var ref2 = function (v) { return typeof v === 'number' && !byId[v] && nodes[v] ? nodes[v] : byId[v]; };
    var links = (src.links || []).map(function (l, i) { var s = ref2(l.source), t = ref2(l.target); if (!s || !t || !(+l.value > 0)) return null; var o = { s: s, t: t, v: +l.value, i: i }; s.outL.push(o); t.inL.push(o); return o; }).filter(Boolean);
    var depth = function (n, seen) { if (n.d != null) return n.d; if (seen[n.id]) return 0; seen[n.id] = 1; n.d = n.inL.length ? Math.max.apply(null, n.inL.map(function (l) { return depth(l.s, seen) + 1; })) : 0; return n.d; };
    nodes.forEach(function (n) { depth(n, {}); n.v = Math.max(n.inL.reduce(function (a, l) { return a + l.v; }, 0), n.outL.reduce(function (a, l) { return a + l.v; }, 0)); });
    var cols = Math.max.apply(null, nodes.map(function (n) { return n.d; }).concat([0])) + 1;
    if (p.align === 'justify') nodes.forEach(function (n) { if (!n.outL.length) n.d = cols - 1; });
    var fmt = chartFormat((labelCfg && labelCfg.valueFormatter) || p.valueFormatter, Math.max.apply(null, nodes.map(function (n) { return n.v; }).concat([0])));
    var nw = p.nodeWidth || 10, pad = p.nodePadding || 12, m = { top: 8, bottom: 8, left: 8, right: 8 }, outside = !labelCfg || labelCfg.position !== 'inside';
    var colX = function (d) { return m.left + (cols > 1 ? d * (W - m.left - m.right - nw) / (cols - 1) : 0); };
    var byCol = []; nodes.forEach(function (n) { (byCol[n.d] = byCol[n.d] || []).push(n); });
    var ih = H - m.top - m.bottom, ky = Math.min.apply(null, byCol.filter(Boolean).map(function (c) { return (ih - pad * (c.length - 1)) / Math.max(1e-9, c.reduce(function (a, n) { return a + n.v; }, 0)); }));
    byCol.forEach(function (c) { if (!c) return; var used = c.reduce(function (a, n) { return a + n.v * ky; }, 0) + pad * (c.length - 1), y = m.top + (p.verticalAlign === 'top' ? 0 : (ih - used) / 2); c.forEach(function (n) { n.x = colX(n.d); n.y = y; n.hgt = Math.max(1, n.v * ky); y += n.hgt + pad; }); });
    var cc = chartColors(cfg, nodes.filter(function (n) { return !n.inL.length; }).map(function (n) { return n.id; })), rootColor = {};
    cc.series.forEach(function (s) { rootColor[s.key] = s.color; });
    nodes.slice().sort(function (a, b) { return a.d - b.d || a.i - b.i; }).forEach(function (n) {
      if (!n.inL.length) { n.color = rootColor[n.id]; return; }
      n.color = (cfg[n.id] && cfg[n.id].color) || n.inL.slice().sort(function (a, b) { return b.v - a.v; })[0].s.color;
    });
    nodes.forEach(function (n) { var so = n.y, to = n.y; n.outL.sort(function (a, b) { return a.t.y - b.t.y; }).forEach(function (l) { l.sy = so; so += l.v * ky; }); n.inL.sort(function (a, b) { return a.s.y - b.s.y; }).forEach(function (l) { l.ty = to; to += l.v * ky; }); });
    var curv = p.linkCurvature != null ? p.linkCurvature : 0.5, lv = linkCfg.variant || 'source', defs = [], marks = [];
    var active = function (l) { return hi ? (hi.link === l || hi.node === l.s || hi.node === l.t) : selected != null ? (l.s.id === selected || l.t.id === selected) : false; };
    links.forEach(function (l) {
      var x0 = l.s.x + nw, x1 = l.t.x, w = l.v * ky, xa = x0 + (x1 - x0) * curv, xb = x1 - (x1 - x0) * curv, fill = lv === 'target' ? l.t.color : l.s.color;
      if (lv === 'gradient') { defs.push(h('linearGradient', { key: 'lg' + l.i, id: gid + 'k' + l.i, gradientUnits: 'userSpaceOnUse', x1: x0, y1: 0, x2: x1, y2: 0 }, h('stop', { offset: 0, style: { stopColor: l.s.color } }), h('stop', { offset: 1, style: { stopColor: l.t.color } }))); fill = 'url(#' + gid + 'k' + l.i + ')'; }
      if (lv === 'solid') fill = 'var(--color-on-surface-muted)';
      marks.push(h('path', { key: 'k' + l.i, className: 'ob-chart__flow' + (active(l) ? ' is-on' : ''), fill: fill, d: 'M' + x0 + ',' + l.sy + 'C' + xa + ',' + l.sy + ' ' + xb + ',' + l.ty + ' ' + x1 + ',' + l.ty + 'V' + (l.ty + w) + 'C' + xb + ',' + (l.ty + w) + ' ' + xa + ',' + (l.sy + w) + ' ' + x0 + ',' + (l.sy + w) + 'Z', onPointerEnter: function () { hover[1]({ link: l }); } }));
    });
    nodes.forEach(function (n) {
      var last = n.d === cols - 1;
      marks.push(h('rect', { key: 'n' + n.i, x: n.x, y: n.y, width: nw, height: n.hgt, rx: nodeCfg.radius != null ? nodeCfg.radius : 2, fill: n.color, className: 'ob-chart__node' + (selected != null && selected !== n.id ? ' is-dim' : ''), onPointerEnter: function () { hover[1]({ node: n }); }, onClick: nodeCfg.isClickable ? function () { sel[1](n.id); } : undefined }));
      if (labelCfg) {
        var lx = outside ? (last ? n.x - 6 : n.x + nw + 6) : n.x + nw / 2, anchor = outside ? (last ? 'end' : 'start') : 'middle';
        marks.push(h('text', { key: 't' + n.i, className: 'ob-chart__tick ob-chart__tick--cat', x: lx, y: n.y + n.hgt / 2, dy: '0.32em', textAnchor: anchor, transform: outside ? undefined : 'rotate(-90 ' + lx + ' ' + (n.y + n.hgt / 2) + ')' }, n.label,
          labelCfg.showValues ? h('tspan', { className: 'ob-chart__tick', dx: 6 }, fmt(n.v)) : null));
      }
    });
    var tip = !hi || !tipCfg ? null : hi.link
      ? { x: (hi.link.s.x + hi.link.t.x) / 2, y: hi.link.ty, title: hi.link.s.label + ' → ' + hi.link.t.label, rows: [{ color: hi.link.s.color, label: 'flow', value: fmt(hi.link.v) }] }
      : { x: hi.node.x + nw, y: hi.node.y, title: hi.node.label, rows: [{ color: hi.node.color, label: 'total', value: fmt(hi.node.v) }] };
    return ChartFrame({ className: p.className, style: p.style, colorStyle: cc.style, title: p.title, description: p.description, isLoading: p.isLoading, legend: null, table: p.table,
      tableHead: ['From', 'To', 'Value'], tableRows: links.map(function (l) { return [l.s.label, l.t.label, fmt(l.v)]; }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || p.title || 'Sankey chart', tabIndex: 0, onPointerLeave: function () { hover[1](null); }, onBlur: function () { hover[1](null); } }, h('defs', null, defs), h('g', { className: revealClass(p.animationType || 'left-to-right') }, marks)),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  Object.assign(SankeyChart, { Node: PNode, NodeLabel: PNodeLabel, Link: PLink, Tooltip: PTooltip });

  /* ---------- Heatmap: daily values on a calendar, GitHub style; one hue in five steps ---------- */
  function HeatmapChart(p) {
    var size = useChartWidth(p.width || 720), ref = size[0], W = p.width || size[1];
    var parts = partsOf(p.children), defaults = parts.empty, tipCfg = defaults ? {} : parts.get('Tooltip'), lgCfg = defaults ? {} : parts.get('Legend');
    var sel = useSelection(p, 'defaultSelectedDate'), selected = sel[0];
    var hover = useState(null), hi = hover[0];
    var cfgKey = Object.keys(p.config || {})[0], cfg = (p.config || {})[cfgKey] || {}, unit = cfg.label || p.unit || '';
    var dKey = p.dateKey || 'date', vKey = p.dataKey || p.valueKey || 'value', vals = {};
    (p.data || []).forEach(function (d) { var k = String(d[dKey]).slice(0, 10); vals[k] = (+d[vKey] || 0) + (vals[k] || 0); });
    var keys = Object.keys(vals).sort(), iso = function (dt) { return dt.toISOString().slice(0, 10); }, day = function (s) { return new Date(s + 'T00:00:00Z'); };
    var rg = p.range, start, end;
    if (Array.isArray(rg)) { start = day(rg[0]); end = day(rg[1]); }
    else if (typeof rg === 'string' && /^\d{4}$/.test(rg)) { start = day(rg + '-01-01'); end = day(rg + '-12-31'); }
    else { end = day(p.end || keys[keys.length - 1] || iso(new Date())); start = day(p.start || iso(new Date(end.getTime() - ((typeof rg === 'number' ? rg : 365) - 1) * 864e5))); }
    var wkStart = p.weekStart === 'monday' ? 1 : 0, s0 = new Date(start.getTime() - ((start.getUTCDay() - wkStart + 7) % 7) * 864e5);
    var weeks = Math.ceil(((end - s0) / 864e5 + 1) / 7);
    var nz = keys.filter(function (k) { var t = day(k); return t >= start && t <= end; }).map(function (k) { return vals[k]; }).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; });
    var mx = nz[nz.length - 1] || 1;
    var th = p.thresholds || (p.scale === 'linear' ? [0.25, 0.5, 0.75].map(function (q) { return mx * q; }) : [0.25, 0.5, 0.75].map(function (q) { return nz.length ? nz[Math.min(nz.length - 1, Math.floor(q * nz.length))] : q; }));
    var level = function (v) { if (!(v > 0)) return 0; for (var i = 0; i < th.length; i++) if (v <= th[i]) return i + 1; return 4; };
    var fmt = chartFormat(p.valueFormatter, mx), left = 30, top = 18, gap = 2;
    var cell = Math.max(6, Math.min(p.cellSize || 14, Math.floor((W - left - 4) / weeks) - gap)), H = top + 7 * (cell + gap) + (lgCfg ? 30 : 6);
    var marks = [], months = {}, dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    (wkStart ? [0, 2, 4] : [1, 3, 5]).forEach(function (r) { marks.push(h('text', { key: 'wd' + r, className: 'ob-chart__tick', x: left - 6, y: top + r * (cell + gap) + cell / 2, dy: '0.32em', textAnchor: 'end' }, dayNames[(r + wkStart) % 7])); });
    var cells = [];
    for (var w = 0; w < weeks; w++) for (var dd = 0; dd < 7; dd++) {
      var dt = new Date(s0.getTime() + (w * 7 + dd) * 864e5); if (dt < start || dt > end) continue;
      var k = iso(dt), x = left + w * (cell + gap), y = top + dd * (cell + gap), mk2 = k.slice(0, 7);
      if (!months[mk2] && dt.getUTCDate() <= 7) { months[mk2] = 1; marks.push(h('text', { key: 'm' + mk2, className: 'ob-chart__tick', x: x, y: top - 6 }, dt.toLocaleString(undefined, { month: 'short', timeZone: 'UTC' }))); }
      cells.push({ k: k, v: vals[k] || 0, x: x, y: y, w: w });
    }
    cells.forEach(function (c, i) {
      marks.push(h('rect', { key: c.k, x: c.x, y: c.y, width: cell, height: cell, rx: 2, className: 'ob-chart__cell' + (hi === i || selected === c.k ? ' is-on' : ''), fill: 'var(--ob-seq-' + level(c.v) + ')',
        style: p.animation !== 'none' ? { animationDelay: Math.round(c.w * 8) + 'ms' } : undefined,
        onPointerEnter: function () { hover[1](i); }, onClick: p.onSelectionChange || p.defaultSelectedDate != null ? function () { sel[1](c.k); } : undefined }));
    });
    if (lgCfg) {
      var ly = top + 7 * (cell + gap) + 12, lx = W - 5 * (cell + gap) - 44;
      marks.push(h('text', { key: 'less', className: 'ob-chart__tick', x: lx - 6, y: ly + cell / 2, dy: '0.32em', textAnchor: 'end' }, lgCfg.lessLabel || p.lessLabel || 'Less'));
      [0, 1, 2, 3, 4].forEach(function (l) { marks.push(h('rect', { key: 'lg' + l, x: lx + l * (cell + gap), y: ly, width: cell, height: cell, rx: 2, fill: 'var(--ob-seq-' + l + ')' })); });
      marks.push(h('text', { key: 'more', className: 'ob-chart__tick', x: lx + 5 * (cell + gap) + 4, y: ly + cell / 2, dy: '0.32em' }, lgCfg.moreLabel || p.moreLabel || 'More'));
    }
    var key = function (e) { var n = cells.length, step = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (step) { e.preventDefault(); hover[1](hi == null ? n - 1 : Math.max(0, Math.min(n - 1, hi + step))); } else if (e.key === 'Escape') hover[1](null); };
    var c = hi != null ? cells[hi] : null, dfmt = (tipCfg && tipCfg.dateFormatter) || p.dateFormatter || function (k) { return day(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
    var tip = !c || !tipCfg ? null : { x: c.x, y: c.y + cell + 4, title: dfmt(c.k), rows: [{ color: 'var(--ob-seq-' + Math.max(1, level(c.v)) + ')', label: unit, value: fmt(c.v) }] };
    return ChartFrame({ className: cx(p.animation !== 'none' && 'ob-chart--grow', p.className), style: p.style, title: p.title, description: p.description, isLoading: p.isLoading, legend: null, table: p.table,
      tableHead: ['Date', unit || vKey], tableRows: cells.filter(function (c) { return c.v > 0; }).map(function (c) { return [c.k, fmt(c.v)]; }) },
      h('div', { ref: ref, className: 'ob-chart__plot', style: { height: H } },
        h('svg', { width: W, height: H, role: 'img', 'aria-label': p.ariaLabel || p.title || 'Activity heatmap', tabIndex: 0, onPointerLeave: function () { hover[1](null); }, onKeyDown: key, onBlur: function () { hover[1](null); } }, marks),
        h(ChartTip, { tip: tip, width: W, config: tipCfg })));
  }
  Object.assign(HeatmapChart, { Tooltip: PTooltip, Legend: PLegend });

  window.Oblivion = Object.assign(window.Oblivion || {}, {
    AreaChart: AreaChart, LineChart: LineChart, BarChart: BarChart, ComposedChart: ComposedChart, RadarChart: RadarChart, PieChart: PieChart, RadialChart: RadialChart, SankeyChart: SankeyChart, HeatmapChart: HeatmapChart,
    PipelineNode: PipelineNode, ProfileMenu: ProfileMenu, ProfilePanel: ProfilePanel, GlassPanel: GlassPanel, MorphShell: MorphShell, ShellDrawer: ShellDrawer, morphGeometry: morphGeometry, MorphingTabs: Tabs, BentoGrid: BentoGrid, BentoCell: BentoCell,
    Button: Button, IconButton: IconButton, Checkbox: Checkbox, Radio: Radio, Switch: Switch, SegmentedControl: SegmentedControl, Slider: Slider, Badge: Badge,
    TextField: TextField, NumberStepper: NumberStepper, Select: Select, Combobox: Combobox, MultiSelect: MultiSelect, TextArea: TextArea, FileUpload: FileUpload,
    Breadcrumbs: Breadcrumbs, Tabs: Tabs, NavList: NavList, Menu: Menu, Pagination: Pagination, Avatar: Avatar, KeyValue: KeyValue, Table: Table, Accordion: Accordion, Link: Link, Kbd: Kbd,
    Notice: Notice, Toast: Toast, Progress: Progress, Spinner: Spinner, Skeleton: Skeleton, EmptyState: EmptyState, Tooltip: Tooltip, Popover: Popover, Dialog: Dialog, Drawer: Drawer, CodeWell: CodeWell, CommandMenu: CommandMenu,
    Logo: Logo, Icon: Icon
  });
})();
