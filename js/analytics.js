
(function () {

    'use strict';

    const ID = 'G-ZM7TNYTBCJ';

    const CONSENT_KEY = 'thein_analytics_consent';

    // Track only the published portfolio.

    if (
        location.hostname !==
        'theinmwae1234-creator.github.io'
    ) return;

    if (window.theinAnalyticsInitialized) return;

    window.theinAnalyticsInitialized = true;

    let enabled = false;
    let started = false;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
        window.dataLayer.push(arguments);
    };

    window['ga-disable-' + ID] = true;

    gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
    });

    function getConsent() {

        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch {
            return null;
        }

    }

    function saveConsent(value) {

        try {
            localStorage.setItem(CONSENT_KEY, value);
        } catch {}

    }

    function track(name, params = {}) {

        if (!enabled) return;

        gtag('event', name, params);

    }

    function enableAnalytics() {

        enabled = true;

        window['ga-disable-' + ID] = false;

        gtag('consent', 'update', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });

        if (started) return;

        started = true;

        const script = document.createElement('script');

        script.async = true;

        script.src =
            'https://www.googletagmanager.com/gtag/js?id=' + ID;

        document.head.appendChild(script);

        gtag('js', new Date());

        gtag('config', ID, {
            send_page_view: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });

        observeProjects();

    }

    function disableAnalytics() {

        enabled = false;

        window['ga-disable-' + ID] = true;

        gtag('consent', 'update', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });

    }

    // TRACK RESUME AND CONTACT LINKS

    document.addEventListener('click', function (event) {

        if (!enabled) return;

        const link = event.target.closest('a[href]');

        if (link) {

            const href = link.getAttribute('href') || '';

            if (/resume\.pdf/i.test(href)) {

                track('resume_click');

            } else if (/linkedin\.com/i.test(href)) {

                track('linkedin_click');

            } else if (/^mailto:/i.test(href)) {

                track('contact_click', {
                    contact_method: 'email'
                });

            } else if (/^tel:/i.test(href)) {

                track('contact_click', {
                    contact_method: 'phone'
                });

            }

        }

    }, true);

    // TRACK PROFILE INTERACTION WITHOUT DRAGGING

    let pointerStart = null;

    document.addEventListener('pointerdown', function (e) {

        if (!e.target.closest('#badge')) return;

        pointerStart = {
            x: e.clientX,
            y: e.clientY,
            id: e.pointerId
        };

    }, true);

    document.addEventListener('pointerup', function (e) {

        if (!pointerStart) return;

        if (e.pointerId !== pointerStart.id) return;

        const distance = Math.hypot(
            e.clientX - pointerStart.x,
            e.clientY - pointerStart.y
        );

        if (distance < 8) {

            track('profile_interaction', {
                interaction_type: 'photo_click'
            });

        }

        pointerStart = null;

    }, true);

    document.addEventListener('pointercancel', function () {

        pointerStart = null;

    }, true);

    // TRACK PROJECT SECTION VIEWS

    const viewedProjects = new Set();

    function observeProjects() {

        if (!('IntersectionObserver' in window)) return;

        const targets = document.querySelectorAll(
            '[data-scene], .engineering-case'
        );

        const allowed = new Set([
            'slng',
            'osiris',
            'sp',
            'sp-internship',
            'sol',
            'liftoff',
            'amazing',
            'farming',
            'achievements',
            'skills'
        ]);

        const observer = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting || !enabled) {
                        return;
                    }

                    const element = entry.target;

                    const name =
                        element.dataset.scene ||
                        element.id;

                    if (!allowed.has(name)) return;

                    if (viewedProjects.has(name)) return;

                    viewedProjects.add(name);

                    track('project_view', {
                        project_name: name
                    });

                    observer.unobserve(element);

                });

            },
            { threshold: 0.15 }
        );

        targets.forEach(target => {

            const name =
                target.dataset.scene ||
                target.id;

            if (allowed.has(name)) {
                observer.observe(target);
            }

        });

    }

    // TRACK VIDEO PLAYBACK

    const playedVideos = new WeakSet();

    document.addEventListener('play', function (event) {

        const video = event.target;

        if (!enabled || video.tagName !== 'VIDEO') return;

        if (video.autoplay) return;

        if (playedVideos.has(video)) return;

        playedVideos.add(video);

        const project = video.closest(
            '.engineering-case, article[id]'
        );

        track('project_video_play', {
            project_name: project
                ? project.id || 'project'
                : 'general'
        });

    }, true);

    // PRIVACY NOTICE AND CONSENT CONTROLS

    function initializePrivacy() {

        const style = document.createElement('style');

        style.textContent = `

            #thein-privacy-banner {
                position: fixed;
                left: 20px;
                bottom: 20px;
                max-width: 340px;
                width: calc(100vw - 40px);
                box-sizing: border-box;
                padding: 18px;
                background: #fffaf0;
                color: #594637;
                border: 1px solid #ded7c9;
                border-radius: 15px;
                box-shadow: 0 6px 25px #59463715;
                font-family: Arial, sans-serif;
                z-index: 99999;
                font-size: 12px;
                line-height: 1.6;
            }

            #thein-privacy-banner[hidden] {
                display: none !important;
            }

            #thein-privacy-banner strong {
                font-size: 15px;
            }

            #thein-privacy-banner p {
                margin: 8px 0 12px;
            }

            #thein-privacy-banner button {
                padding: 9px 12px;
                border-radius: 18px;
                border: 1px solid #637957;
                background: #637957;
                color: white;
                cursor: pointer;
                font-size: 12px;
            }

            #thein-privacy-banner a {
                color: #637957;
                text-decoration: underline;
            }

            #thein-privacy-banner .privacy-buttons {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            #thein-privacy-settings {
                background: none;
                border: none;
                color: #79695c;
                font-family: Arial, sans-serif;
                font-size: 11px;
                text-decoration: underline;
                cursor: pointer;
                display: block;
                margin: 15px auto;
                padding: 8px;
            }

        `;

        document.head.appendChild(style);

        const banner = document.createElement('aside');

        banner.id = 'thein-privacy-banner';

        banner.setAttribute(
            'aria-label',
            'Analytics privacy preferences'
        );

        banner.innerHTML = `

            <strong>A little privacy note</strong>

            <p>
                This portfolio uses optional Google Analytics
                to understand visits, project engagement and
                resume clicks. Analytics may process device,
                approximate location and browsing information.
                You can decline and still explore everything.
            </p>

            <p>
                <a href="https://policies.google.com/privacy"
                   target="_blank" rel="noopener">
                    Google Privacy Policy
                </a>
            </p>

            <div class="privacy-buttons">

                <button type="button" id="thein-accept">
                    Allow analytics
                </button>

                <button type="button" id="thein-decline">
                    Decline analytics
                </button>

            </div>

        `;

        document.body.appendChild(banner);

        const settings = document.createElement('button');

        settings.id = 'thein-privacy-settings';

        settings.type = 'button';

        settings.textContent = 'Privacy settings';

        const footer = document.querySelector('footer');

        (footer || document.body).appendChild(settings);

        settings.addEventListener('click', function () {

            banner.hidden = false;

        });

        document.getElementById('thein-accept')
            .addEventListener('click', function () {

                saveConsent('accepted');

                enableAnalytics();

                banner.hidden = true;

            });

        document.getElementById('thein-decline')
            .addEventListener('click', function () {

                saveConsent('declined');

                disableAnalytics();

                banner.hidden = true;

            });

        const consent = getConsent();

        banner.hidden = consent !== null;

        if (consent === 'accepted') {

            enableAnalytics();

        }

    }

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializePrivacy,
            { once: true }
        );

    } else {

        initializePrivacy();

    }

})();
