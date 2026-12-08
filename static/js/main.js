// Shared enhancements for the static pages.
document.addEventListener('DOMContentLoaded', function () {
    // Keep the copyright year current without a build step.
    document.querySelectorAll('[data-year]').forEach(function (element) {
        element.textContent = String(new Date().getFullYear());
    });

    // Highlight the current section if the page did not set it explicitly.
    var currentPath = window.location.pathname.replace(/index\.html$/, '');
    document.querySelectorAll('.site-nav a').forEach(function (link) {
        if (link.hasAttribute('aria-current')) {
            return;
        }

        var linkPath = new URL(link.href, window.location.origin).pathname.replace(/index\.html$/, '');
        var isCurrent = linkPath === '/'
            ? currentPath === '/'
            : currentPath.indexOf(linkPath) === 0;

        if (isCurrent) {
            link.setAttribute('aria-current', 'page');
        }
    });
});
