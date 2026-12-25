/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
window.ZI18n = (() => {
    let lang = 'en';
    try { lang = localStorage.getItem('zapnoria-language') === 'fr' ? 'fr' : 'en'; } catch {}
    const t = key => lang === 'fr' ? (window.ZFrench[key] ?? key) : key;
    function setLanguage(value) {
        lang = value === 'fr' ? 'fr' : 'en';
        try { localStorage.setItem('zapnoria-language', lang); } catch {}
    }
    function applyStatic() {
        document.documentElement.lang = lang;
        for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
        for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
    }
    return { t, setLanguage, language: () => lang, applyStatic };
})();
