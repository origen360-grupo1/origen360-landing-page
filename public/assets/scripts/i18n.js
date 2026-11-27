/* Origen360 TB2: bilingual interface (English by default, Spanish as alternative).
   The HTML and scripts keep Spanish as the source text. This engine translates the visible text,
   accessible names and tooltips with the centralized dictionary in i18n-dictionary.js, follows the
   content that the other scripts render later (MutationObserver) and restores the Spanish source when
   the visitor switches back. It never touches form values typed by the visitor or stored data. */
(function (root) {
    'use strict';
    var STORAGE_KEY = 'origen360.idioma';
    var LANGS = ['en', 'es'];
    var DEFAULT_LANG = 'en';
    var ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'data-tip', 'data-label', 'aria-roledescription', 'aria-valuetext'];
    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, TEMPLATE: 1 };
    var MONTHS = { ene: 'Jan', feb: 'Feb', mar: 'Mar', abr: 'Apr', may: 'May', jun: 'Jun', jul: 'Jul', ago: 'Aug', set: 'Sep', sept: 'Sep', sep: 'Sep', oct: 'Oct', nov: 'Nov', dic: 'Dec' };

    function normalize(text) { return String(text).replace(/\s+/g, ' ').trim(); }
    function escapeRegExp(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function isWordChar(ch) { return /[\p{L}\p{N}]/u.test(ch); }

    function createTranslator(table) {
        var entries = table || {};
        var keys = Object.keys(entries);
        var englishValues = new Set(keys.map(function (k) { return entries[k]; }));
        var cache = new Map();
        // One alternation, longest keys first: each part of a composed message is translated once.
        var pattern = keys.filter(function (k) { return k.length > 1; }).sort(function (a, b) { return b.length - a.length; }).map(function (k) {
            return (isWordChar(k[0]) ? '(?<![\\p{L}\\p{N}])' : '') + escapeRegExp(k) + (isWordChar(k[k.length - 1]) ? '(?![\\p{L}\\p{N}])' : '');
        }).join('|');
        var fragments = pattern ? new RegExp(pattern, 'gu') : null;

        function translateDates(text) {
            return text
                .replace(/\b(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)\b\.?(?: (\d{4}))?/g, function (m, d, mo, y) { return MONTHS[mo] + ' ' + d + (y ? ', ' + y : ''); })
                .replace(/\b(a|p)\.\s?m\./g, function (m, x) { return x === 'a' ? 'AM' : 'PM'; });
        }

        function translateCore(core) {
            if (Object.prototype.hasOwnProperty.call(entries, core)) return entries[core];
            if (englishValues.has(core)) return core;
            var out = fragments ? core.replace(fragments, function (m) { return entries[m]; }) : core;
            return translateDates(out);
        }

        return function translate(text) {
            if (typeof text !== 'string' || !/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(text)) return text;
            if (cache.has(text)) return cache.get(text);
            var lead = text.match(/^\s*/)[0], trail = text.slice(lead.length).match(/\s*$/)[0];
            var core = normalize(text);
            var result = core ? lead + translateCore(core) + trail : text;
            if (cache.size < 5000) cache.set(text, result);
            return result;
        };
    }

    function pickLanguage(stored, fallback) { return LANGS.indexOf(stored) >= 0 ? stored : (fallback || DEFAULT_LANG); }

    function readStoredLanguage(storage) {
        try { return storage ? storage.getItem(STORAGE_KEY) : null; } catch (e) { return null; }
    }
    function storeLanguage(storage, lang) {
        try { if (storage) storage.setItem(STORAGE_KEY, lang); return true; } catch (e) { return false; }
    }

    var api = { createTranslator: createTranslator, pickLanguage: pickLanguage, readStoredLanguage: readStoredLanguage, storeLanguage: storeLanguage, STORAGE_KEY: STORAGE_KEY, DEFAULT_LANG: DEFAULT_LANG, LANGS: LANGS };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

    var d = root.document;
    var dictionary = root.Origen360I18nDictionary || { en: {} };
    var storage = null;
    try { storage = root.localStorage; } catch (e) { storage = null; }
    var translators = { en: createTranslator(dictionary.en) };
    var lang = pickLanguage(readStoredLanguage(storage));
    var sourceText = new WeakMap(), appliedText = new WeakMap();
    var sourceAttr = new WeakMap(), appliedAttr = new WeakMap();
    var observer = null;
    var originalTitle = d.title;
    var metaDescription = d.querySelector('meta[name="description"]');
    var originalDescription = metaDescription ? metaDescription.getAttribute('content') : '';
    var listeners = [];

    function t(text) { return lang === 'es' || !translators[lang] ? text : translators[lang](text); }

    function skipped(el) {
        for (var node = el; node && node.nodeType === 1; node = node.parentNode) {
            if (SKIP_TAGS[node.tagName] || node.hasAttribute('data-i18n-skip') || node.getAttribute('translate') === 'no') return true;
        }
        return false;
    }

    function handleText(node) {
        var current = node.nodeValue;
        if (!current || !current.trim()) return;
        if (appliedText.get(node) === current) return; // our own last write
        sourceText.set(node, current);
        var out = t(current);
        appliedText.set(node, out);
        if (out !== current) node.nodeValue = out;
    }

    function handleAttr(el, name) {
        if (!el.hasAttribute(name)) return;
        var current = el.getAttribute(name);
        var applied = appliedAttr.get(el) || {};
        if (applied[name] === current) return;
        var sources = sourceAttr.get(el) || {};
        sources[name] = current;
        sourceAttr.set(el, sources);
        var out = t(current);
        applied[name] = out;
        appliedAttr.set(el, applied);
        if (out !== current) el.setAttribute(name, out);
    }

    function refreshText(node) {
        if (!sourceText.has(node)) return handleText(node);
        if (appliedText.get(node) !== node.nodeValue) return handleText(node);
        var out = t(sourceText.get(node));
        appliedText.set(node, out);
        if (out !== node.nodeValue) node.nodeValue = out;
    }

    function refreshAttr(el, name) {
        var sources = sourceAttr.get(el), applied = appliedAttr.get(el) || {};
        if (!sources || !(name in sources) || applied[name] !== el.getAttribute(name)) return handleAttr(el, name);
        var out = t(sources[name]);
        applied[name] = out;
        appliedAttr.set(el, applied);
        if (out !== el.getAttribute(name)) el.setAttribute(name, out);
    }

    function walk(rootNode, refresh) {
        if (!rootNode) return;
        if (rootNode.nodeType === 3) { if (!skipped(rootNode.parentNode)) (refresh ? refreshText : handleText)(rootNode); return; }
        if (rootNode.nodeType !== 1 || skipped(rootNode)) return;
        var elements = [rootNode].concat(Array.prototype.slice.call(rootNode.querySelectorAll('*')));
        elements.forEach(function (el) {
            if (SKIP_TAGS[el.tagName] || el.hasAttribute('data-i18n-skip') || el.getAttribute('translate') === 'no') return;
            ATTRS.forEach(function (name) { if (el.hasAttribute(name)) (refresh ? refreshAttr : handleAttr)(el, name); });
            if (el.tagName === 'INPUT' && /^(button|submit|reset)$/.test(el.type) && el.hasAttribute('value')) (refresh ? refreshAttr : handleAttr)(el, 'value');
        });
        var walker = d.createTreeWalker(rootNode, 4 /* NodeFilter.SHOW_TEXT */);
        var batch = [];
        for (var n = walker.nextNode(); n; n = walker.nextNode()) batch.push(n);
        batch.forEach(function (node) { if (!skipped(node.parentNode)) (refresh ? refreshText : handleText)(node); });
    }

    function onMutations(records) {
        records.forEach(function (r) {
            if (r.type === 'characterData') { if (!skipped(r.target.parentNode)) handleText(r.target); }
            else if (r.type === 'attributes') { if (!skipped(r.target)) handleAttr(r.target, r.attributeName); }
            else Array.prototype.forEach.call(r.addedNodes, function (n) { walk(n, false); });
        });
    }

    function updateSwitch() {
        Array.prototype.forEach.call(d.querySelectorAll('[data-lang-option]'), function (btn) {
            btn.setAttribute('aria-pressed', btn.getAttribute('data-lang-option') === lang ? 'true' : 'false');
        });
    }

    function applyDocumentLevel() {
        d.documentElement.lang = lang;
        d.title = t(originalTitle);
        if (metaDescription) metaDescription.setAttribute('content', t(originalDescription));
    }

    function setLanguage(next, options) {
        next = pickLanguage(next, lang);
        var changed = next !== lang;
        lang = next;
        if (!options || options.persist !== false) storeLanguage(storage, lang);
        if (observer) observer.disconnect();
        applyDocumentLevel();
        walk(d.body, true);
        observe();
        updateSwitch();
        if (changed) {
            var status = d.getElementById('idioma-estado');
            if (status) status.textContent = lang === 'en' ? 'Language changed to English.' : 'Idioma cambiado a español.';
            listeners.forEach(function (fn) { try { fn(lang); } catch (e) { /* a listener must not break the switch */ } });
        }
        return lang;
    }

    function observe() {
        if (!root.MutationObserver) return;
        if (!observer) observer = new root.MutationObserver(onMutations);
        observer.observe(d.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }

    Array.prototype.forEach.call(d.querySelectorAll('[data-lang-option]'), function (btn) {
        btn.addEventListener('click', function () {
            setLanguage(btn.getAttribute('data-lang-option'));
            // On narrow phones only the other language is shown: keep keyboard focus on the visible option.
            if (!btn.getClientRects().length) {
                var other = d.querySelector('[data-lang-option][aria-pressed="false"]');
                if (other) other.focus();
            }
        });
    });

    root.Origen360I18n = {
        t: t,
        getLanguage: function () { return lang; },
        setLanguage: setLanguage,
        locale: function () { return lang === 'en' ? 'en-US' : 'es-PE'; },
        onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
    };

    applyDocumentLevel();
    walk(d.body, false);
    observe();
    updateSwitch();
    d.documentElement.classList.remove('i18n-pending');
})(typeof window !== 'undefined' ? window : this);
