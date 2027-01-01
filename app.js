(() => {
    'use strict';

    document.documentElement.classList.add('js-reveal');

    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // 1. Theme Toggle
    const THEME_KEY = 'dark-fansite-theme';
    const themeBtn = document.getElementById('theme-toggle');

    function applyTheme(theme) {
        const next = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        if (themeBtn) {
            themeBtn.setAttribute(
                'aria-label',
                next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            );
        }
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', next === 'dark' ? '#070b0d' : '#f2f0ea');
        }
    }

    let savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch { savedTheme = null; }

    if (savedTheme === 'light' || savedTheme === 'dark') {
        applyTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        applyTheme('light');
    }

    themeBtn?.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
    });

    // 2. Sticky Header, Mobile Drawer & Accessible Dropdown
    const header = document.getElementById('site-header');
    const mobileToggle = document.getElementById('mobile-toggle');
    const siteNav = document.getElementById('site-nav');
    const dropdownParent = document.querySelector('.has-dropdown');
    const dropdownBtn = dropdownParent?.querySelector('.nav-dropdown-btn');

    function closeMobileNav() {
        siteNav?.classList.remove('is-open');
        mobileToggle?.setAttribute('aria-expanded', 'false');
        mobileToggle?.setAttribute('aria-label', 'Open menu');
    }

    function closeDropdown() {
        dropdownParent?.classList.remove('is-open');
        dropdownBtn?.setAttribute('aria-expanded', 'false');
    }

    mobileToggle?.addEventListener('click', () => {
        const isOpen = siteNav.classList.toggle('is-open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
        mobileToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    dropdownBtn?.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = dropdownParent.classList.toggle('is-open');
        dropdownBtn.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            closeMobileNav();
            closeDropdown();
        });
    });

    document.addEventListener('click', (event) => {
        if (dropdownParent && !dropdownParent.contains(event.target)) {
            closeDropdown();
        }
        if (
            siteNav?.classList.contains('is-open') &&
            !siteNav.contains(event.target) &&
            !mobileToggle?.contains(event.target)
        ) {
            closeMobileNav();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeDropdown();
            closeMobileNav();
        }
    });

    // 3. Scroll-to-Top Progress Ring & Header State
    const backToTopBtn = document.getElementById('back-to-top');
    const scrollRing = document.getElementById('scroll-ring');
    const RING_CIRCUMFERENCE = 2 * Math.PI * 19;

    let ticking = false;
    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

        header?.classList.toggle('is-scrolled', scrollTop > 16);
        backToTopBtn?.classList.toggle('is-visible', scrollTop > 320);

        if (scrollRing) {
            scrollRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
        }
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateScrollUI);
            ticking = true;
        }
    }, { passive: true });
    updateScrollUI();

    backToTopBtn?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 4. Smooth Section Reveal Observer
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // 5. Interactive 33-Year Time Cycle Explorer
    const ERAS = {
        1921: {
            angle: -120,
            title: 'The Birth of Sic Mundus',
            summary: 'In the aftermath of the Great War, a secret society excavates the cave passage beneath Winden and guards the earliest portal through time.',
            events: [
                'Excavation of the Winden cave tunnel begins',
                'Sic Mundus operates beneath the local church',
                'Young Noah confronts his place inside the prophecy'
            ],
            locations: ['Winden Church Crypt', 'The Cave Passage', 'Sic Mundus Headquarters']
        },
        1953: {
            angle: 120,
            title: 'Foundations of the Knot',
            summary: 'Two unidentified bodies appear at the construction site of Winden\u2019s future nuclear power plant, drawing young policeman Egon Tiedemann into a mystery he cannot solve.',
            events: [
                'Construction begins on the Winden nuclear power plant',
                'H.G. Tannhaus begins crafting the brass time device',
                'Ulrich Nielsen arrives from 2019 pursuing Helge Doppler'
            ],
            locations: ['Power Plant Site', 'Tannhaus Clock Shop', 'Police Station']
        },
        1986: {
            angle: 240,
            title: 'The Incident & The Bunker',
            summary: 'A summer nuclear incident creates the dark matter residue known as the God Particle. Claudia Tiedemann takes command of the plant while Mads Nielsen vanishes.',
            events: [
                'Claudia Tiedemann becomes the plant\u2019s first female director',
                'Secret radioactive barrels are hidden inside the caves',
                'Mikkel Nielsen steps back from 2019 and starts a new life'
            ],
            locations: ['Winden Power Plant', 'Doppler Bunker', 'Tiedemann Residence']
        },
        2019: {
            angle: 0,
            title: 'Where the Thread Unravels',
            summary: 'Two children disappear beneath ominous rains and flickering lights. Jonas discovers his father\u2019s suicide letter \u2014 and the impossible truth connecting every family in town.',
            events: [
                'Mikkel Nielsen vanishes inside the Winden forest caves',
                'Michael Kahnwald leaves a letter dated November 4, 2019',
                'Jonas receives a map and a strange letter from The Stranger'
            ],
            locations: ['Kahnwald House', 'Winden Comprehensive School', 'Forest Caves']
        },
        2052: {
            angle: 360,
            title: 'After the Apocalypse',
            summary: 'Decades after the June 2020 catastrophe, Winden lies in ash and silence. Survivors gather around the ruins of the power plant while a stabilized God Particle hums overhead.',
            events: [
                'Winden is abandoned beneath a quarantined Dead Zone',
                'Elisabeth Doppler leads the remnant community of survivors',
                'Jonas learns the true cost of attempting to close the loop'
            ],
            locations: ['Ruined Power Plant', 'The Dead Zone', 'Winden Bunker Shelter']
        }
    };

    const eraTabs = document.querySelectorAll('.era-tab');
    const eraPanel = document.getElementById('era-panel');
    const cycleKnot = document.getElementById('cycle-knot');
    const cycleYearReadout = document.getElementById('cycle-year-readout');

    function renderEra(year) {
        const data = ERAS[year];
        if (!data || !eraPanel) return;

        if (cycleKnot) cycleKnot.style.transform = `rotate(${data.angle}deg)`;
        if (cycleYearReadout) cycleYearReadout.textContent = year;

        const eventItems = data.events.map((e) => `<li>${e}</li>`).join('');
        const locItems = data.locations.map((l) => `<li>${l}</li>`).join('');

        eraPanel.innerHTML = `
            <div class="era-fade">
                <h3>${year} &mdash; ${data.title}</h3>
                <p class="era-summary">${data.summary}</p>
                <div class="era-details">
                    <div class="era-box">
                        <span class="era-box-label">Key Events</span>
                        <ul>${eventItems}</ul>
                    </div>
                    <div class="era-box">
                        <span class="era-box-label">Locations</span>
                        <ul>${locItems}</ul>
                    </div>
                </div>
            </div>
        `;
    }

    eraTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            eraTabs.forEach((t) => {
                t.classList.remove('is-active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('is-active');
            tab.setAttribute('aria-selected', 'true');
            renderEra(tab.dataset.year);
        });

        tab.addEventListener('keydown', (event) => {
            let nextIdx = null;
            if (event.key === 'ArrowRight') nextIdx = (index + 1) % eraTabs.length;
            if (event.key === 'ArrowLeft') nextIdx = (index - 1 + eraTabs.length) % eraTabs.length;
            if (nextIdx !== null) {
                event.preventDefault();
                eraTabs[nextIdx].focus();
                eraTabs[nextIdx].click();
            }
        });
    });

    renderEra('2019');

    // 6. Seasons Guide Tabs
    const SEASONS = {
        1: {
            title: 'Season I \u2014 Secrets',
            badge: '2017 \u00b7 10 Episodes',
            quote: '\u201cThe distinction between past, present, and future is only a stubbornly persistent illusion.\u201d',
            desc: 'When young Mikkel Nielsen disappears on a stormy night near the Winden caves, four families scramble for answers \u2014 uncovering a hidden 33-year passage connecting 1953, 1986, and 2019.',
            motifs: ['1953 / 1986 / 2019', 'Bootstrap Paradox', 'The Brass Device', 'Missing Children'],
            imdbUrl: 'https://www.imdb.com/title/tt5753856/episodes/?season=1'
        },
        2: {
            title: 'Season II \u2014 Cycles',
            badge: '2019 \u00b7 8 Episodes',
            quote: '\u201cWhat we know is a drop, what we don\u2019t know is an ocean.\u201d',
            desc: 'The timeline widens to include 1921 and the ruined future of 2052. As the June 27, 2020 apocalypse draws closer, travelers race to either trigger the next cycle or destroy the knot altogether.',
            motifs: ['1921 & 2052', 'Sic Mundus', 'The God Particle', 'The Apocalypse'],
            imdbUrl: 'https://www.imdb.com/title/tt5753856/episodes/?season=2'
        },
        3: {
            title: 'Season III \u2014 Paradise',
            badge: '2020 \u00b7 8 Episodes',
            quote: '\u201cThe beginning is the end, and the end is the beginning.\u201d',
            desc: 'A second mirrored world enters the equation \u2014 where Jonas was never born and Martha wears the yellow coat. Across tangled generations and parallel cycles, the series reveals its startling Origin World.',
            motifs: ['Adam & Eva Worlds', 'Quantum Entanglement', 'The Origin World', 'Breaking the Knot'],
            imdbUrl: 'https://www.imdb.com/title/tt5753856/episodes/?season=3'
        }
    };

    const seasonTabs = document.querySelectorAll('.season-tab');
    const seasonPanel = document.getElementById('season-panel');

    function renderSeason(num) {
        const s = SEASONS[num];
        if (!s || !seasonPanel) return;

        const motifs = s.motifs.map((m) => `<span>${m}</span>`).join('');
        seasonPanel.innerHTML = `
            <div class="era-fade">
                <div class="season-header">
                    <h3>${s.title}</h3>
                    <span class="season-badge">${s.badge}</span>
                </div>
                <p class="season-quote">${s.quote}</p>
                <p class="season-desc">${s.desc}</p>
                <div class="season-motifs">${motifs}</div>
                <div class="season-actions">
                    <a class="btn btn-primary" href="https://www.netflix.com/title/80100172" target="_blank" rel="noopener noreferrer">
                        Watch Season ${num} on Netflix &#8599;
                    </a>
                    <a class="btn btn-ghost" href="${s.imdbUrl}" target="_blank" rel="noopener noreferrer">
                        IMDb Episode Guide &#8599;
                    </a>
                </div>
            </div>
        `;
    }

    seasonTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            seasonTabs.forEach((t) => {
                t.classList.remove('is-active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('is-active');
            tab.setAttribute('aria-selected', 'true');
            renderSeason(tab.dataset.season);
        });

        tab.addEventListener('keydown', (event) => {
            let nextIdx = null;
            if (event.key === 'ArrowRight') nextIdx = (index + 1) % seasonTabs.length;
            if (event.key === 'ArrowLeft') nextIdx = (index - 1 + seasonTabs.length) % seasonTabs.length;
            if (nextIdx !== null) {
                event.preventDefault();
                seasonTabs[nextIdx].focus();
                seasonTabs[nextIdx].click();
            }
        });
    });

    renderSeason('1');

    // 7. Character Filters & Accessible Dossier Modal
    const CHARACTER_DOSSIERS = {
        jonas: {
            name: 'Jonas Kahnwald',
            role: 'Kahnwald Family \u00b7 Traveler',
            img: 'assets/jonas-kahnwald.webp',
            alt: 'Jonas Kahnwald',
            bio: 'Grieving the sudden loss of his father, Jonas discovers a handwritten letter revealing a terrifying family secret. Armed with a yellow raincoat and fierce loyalty, he steps into the caves and becomes the emotional center of Winden\u2019s paradox.',
            timelines: '2019 \u00b7 1986 \u00b7 2052 \u00b7 1921',
            actor: 'Louis Hofmann',
            keyObject: 'Michael\u2019s Letter & Yellow Raincoat'
        },
        martha: {
            name: 'Martha Nielsen',
            role: 'Nielsen Family \u00b7 Mirror Counterpart',
            img: 'assets/martha-nielsen.webp',
            alt: 'Martha Nielsen',
            bio: 'Smart, observant, and devastated by her younger brother Mikkel\u2019s disappearance, Martha stands at the crossroads of love and destiny. Her connection to Jonas stretches far beyond a single world or timeline.',
            timelines: '2019 \u00b7 Parallel Worlds',
            actor: 'Lisa Vicari',
            keyObject: 'St. Christopher Pendant'
        },
        ulrich: {
            name: 'Ulrich Nielsen',
            role: 'Nielsen Family \u00b7 Police Officer',
            img: 'assets/ulrich-nielsen.webp',
            alt: 'Ulrich Nielsen',
            bio: 'Driven by both the unsolved disappearance of his brother Mads in 1986 and his son Mikkel in 2019, Ulrich refuses to stop searching. His fury leads him across decades \u2014 where one reckless choice locks the past in place.',
            timelines: '1986 \u00b7 2019 \u00b7 1953',
            actor: 'Oliver Masucci',
            keyObject: '1953 Newspaper Clipping'
        },
        claudia: {
            name: 'Claudia Tiedemann',
            role: 'Tiedemann Family \u00b7 \u201cThe White Devil\u201d',
            img: 'assets/claudia-tiedemann.webp',
            alt: 'Young and adult Claudia Tiedemann',
            bio: 'Brilliant, fiercely pragmatic, and devoted to her daughter Regina, Claudia rises from ambitious girl to director of the Winden power plant. After glimpsing the truth hidden in the caves, she becomes the lone strategist studying how to sever the knot for good.',
            timelines: '1953 \u00b7 1986 \u00b7 2019 \u00b7 2052',
            actor: 'Julika Jenkins / Lisa Kreuzer / Gwendolyn G\u00f6bel',
            keyObject: 'Leather-Bound Triquetra Notebook'
        },
        stranger: {
            name: 'The Stranger',
            role: 'Adult Jonas Kahnwald \u00b7 Traveler',
            img: 'assets/the-stranger.jpg',
            alt: 'The Stranger (adult Jonas Kahnwald)',
            bio: 'Arriving in Winden in 2019 carrying a battered rucksack and a ticking brass apparatus, The Stranger hides his scars beneath a heavy coat. Years inside the post-apocalyptic future taught him how painful \u2014 and deceptive \u2014 breaking the cycle truly is.',
            timelines: '2019 \u00b7 2052 \u00b7 1921',
            actor: 'Andreas Pietschmann',
            keyObject: 'H.G. Tannhaus Brass Time Machine'
        }
    };

    const filterChips = document.querySelectorAll('.filter-chip');
    const charCards = document.querySelectorAll('.char-card');

    filterChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const filter = chip.dataset.filter;
            filterChips.forEach((c) => c.classList.remove('is-active'));
            chip.classList.add('is-active');

            charCards.forEach((card) => {
                const families = (card.dataset.families || '').split(' ');
                const show = filter === 'all' || families.includes(filter);
                card.classList.toggle('is-hidden', !show);
            });
        });
    });

    const modal = document.getElementById('char-modal');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');
    let lastFocusedEl = null;

    function openCharacterModal(id) {
        const d = CHARACTER_DOSSIERS[id];
        if (!d || !modal || !modalBody) return;

        lastFocusedEl = document.activeElement;
        modalBody.innerHTML = `
            <img class="modal-photo" src="${d.img}" alt="${d.alt}">
            <div class="modal-content">
                <h3 id="modal-title">${d.name}</h3>
                <p class="modal-role">${d.role}</p>
                <p class="modal-bio">${d.bio}</p>
                <div class="modal-meta">
                    <div><strong>Active Timelines</strong><span>${d.timelines}</span></div>
                    <div><strong>Portrayed By</strong><span>${d.actor}</span></div>
                    <div><strong>Key Artifact</strong><span>${d.keyObject}</span></div>
                </div>
            </div>
        `;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        modalClose?.focus();
    }

    function closeCharacterModal() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
        }
    }

    charCards.forEach((card) => {
        card.addEventListener('click', () => {
            openCharacterModal(card.dataset.character);
        });
    });

    modalClose?.addEventListener('click', closeCharacterModal);
    modal?.addEventListener('click', (event) => {
        if (event.target === modal) closeCharacterModal();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeCharacterModal();
    });

    // 8. Inline Newsletter Validation
    const form = document.getElementById('newsletter-form');
    const emailInput = document.getElementById('email');
    const feedback = document.getElementById('form-feedback');
    const SUB_KEY = 'dark-fansite-subscribed';

    try {
        const existingEmail = localStorage.getItem(SUB_KEY);
        if (existingEmail && feedback) {
            feedback.textContent = `You\u2019re subscribed as ${existingEmail}.`;
            feedback.className = 'form-feedback is-success';
        }
    } catch { /* ignore */ }

    form?.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = (emailInput?.value || '').trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!feedback) return;

        if (!emailRegex.test(email)) {
            feedback.textContent = 'Please enter a valid email address.';
            feedback.className = 'form-feedback is-error';
            emailInput?.focus();
            return;
        }

        feedback.textContent = `Thank you for subscribing, ${email}. See you in 33 years.`;
        feedback.className = 'form-feedback is-success';
        emailInput.value = '';
        try { localStorage.setItem(SUB_KEY, email); } catch { /* ignore */ }
    });
})();