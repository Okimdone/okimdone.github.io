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

    // Thin progress line that tracks how far down the page you are.
    var progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);

    var ticking = false;

    function updateProgress() {
        var scrollable = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
        progress.style.transform = 'scaleX(' + Math.min(Math.max(ratio, 0), 1) + ')';
        ticking = false;
    }

    function requestProgress() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateProgress);
        }
    }

    window.addEventListener('scroll', requestProgress, { passive: true });
    window.addEventListener('resize', requestProgress, { passive: true });
    updateProgress();

    // Pointer spotlight on cards. Skipped for touch and reduced-motion users.
    var finePointer = window.matchMedia('(pointer: fine)').matches;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (finePointer && !reducedMotion) {
        document.querySelectorAll('.card, .project, .tool-group, .edu-card').forEach(function (card) {
            card.addEventListener('pointermove', function (event) {
                var bounds = card.getBoundingClientRect();
                card.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width) * 100 + '%');
                card.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height) * 100 + '%');
            }, { passive: true });

            card.addEventListener('pointerleave', function () {
                card.style.removeProperty('--mx');
                card.style.removeProperty('--my');
            });
        });
    }

    // Fade sections in as they enter the viewport.
    if (!reducedMotion && 'IntersectionObserver' in window) {
        var revealTargets = document.querySelectorAll(
            '.impact-grid, .section-head, .cards, .projects, .background-grid, .toolbox, #writing, .contact-inner'
        );

        if (revealTargets.length) {
            document.body.classList.add('reveal-ready');

            var revealObserver = new IntersectionObserver(function (entries, observer) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

            revealTargets.forEach(function (target, index) {
                target.classList.add('reveal');
                target.style.setProperty('--reveal-delay', (index % 3) * 60 + 'ms');
                revealObserver.observe(target);
            });

            // Safety net for fast jumps: reveal anything currently on screen.
            var revealFrame = false;

            function revealVisible() {
                revealTargets.forEach(function (target) {
                    if (target.classList.contains('is-visible')) {
                        return;
                    }

                    var rect = target.getBoundingClientRect();
                    if (rect.top < window.innerHeight && rect.bottom > 0) {
                        target.classList.add('is-visible');
                        revealObserver.unobserve(target);
                    }
                });
                revealFrame = false;
            }

            function requestReveal() {
                if (!revealFrame) {
                    revealFrame = true;
                    window.requestAnimationFrame(revealVisible);
                }
            }

            window.addEventListener('scroll', requestReveal, { passive: true });
            window.addEventListener('resize', requestReveal, { passive: true });
        }
    }
});
