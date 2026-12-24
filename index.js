(function () {
            'use strict';

            var PAGES = ['home', 'news', 'agenda', 'team', 'projects', 'manual', 'contact'];
            var pageLoadedAt = Date.now();

            function esc(value) {
                return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
                    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
                });
            }

            function safeHttps(url) {
                try { var u = new URL(url); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; }
            }

            function safeImage(url) {
                if (!url) return '';
                if (/^[\w\-\/\.]+$/.test(url) && url.indexOf('..') === -1) return url;
                return safeHttps(url);
            }

            /* ---------- BASE DE DONNÉES (lecture publique + dépôt de demandes) ---------- */
            var CFG = window.TS1_CONFIG || {};
            var API = (/^https:\/\//.test(CFG.SUPABASE_URL || '') && CFG.SUPABASE_ANON_KEY &&
                !/VOTRE/.test(CFG.SUPABASE_URL + CFG.SUPABASE_ANON_KEY)) ? CFG : null;

            function rest(path, init) {
                if (!API) return Promise.reject(new Error('non configuré'));
                init = init || {};
                var key = API.SUPABASE_ANON_KEY;
                var headers = { apikey: key };
                if (key.indexOf('eyJ') === 0) headers.Authorization = 'Bearer ' + key;
                if (init.body) { headers['Content-Type'] = 'application/json'; headers.Prefer = 'return=minimal'; }
                return fetch(API.SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/' + path, {
                    method: init.method || 'GET',
                    headers: headers,
                    body: init.body ? JSON.stringify(init.body) : undefined
                }).then(function (r) {
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    return init.body ? null : r.json();
                });
            }

            var memo = {};
            var centralSiteContent = null;
            function loadOnce(key, path, fallback) {
                if (!memo[key]) {
                    memo[key] = !API
                        ? Promise.resolve({ rows: fallback, live: false })
                        : rest(path)
                            .then(function (rows) { return { rows: rows, live: true }; })
                            .catch(function () { delete memo[key]; return { rows: fallback, live: false }; });
                }
                return memo[key];
            }

            /* Contenu de secours : affiché si la base n'est pas configurée ou injoignable */
            var NEWS_FALLBACK = [
                { title: 'Succès FilmsAll', description: 'Déploiement sur Netlify OK.', image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400', source: 'TS NEWS' },
                { title: 'FilmsAll v2', description: 'Sécurité renforcée.', image_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400', source: 'TS NEWS' }
            ];
            var AGENDA_FALLBACK = []; /* Aucun faux événement : les données réelles viennent de Supabase. */

            /* ---------- MENU ACCESSIBLE ---------- */
            var sidebar = document.getElementById('sidebar');
            var overlay = document.getElementById('overlay');
            var burger = document.getElementById('hamburger');
            var drawerClose = document.getElementById('drawer-close');
            var lastFocusedElement = null;

            function openSidebar() {
                if (sidebar.classList.contains('open')) return;
                lastFocusedElement = document.activeElement;
                sidebar.classList.add('open');
                overlay.classList.add('open');
                sidebar.setAttribute('aria-hidden', 'false');
                sidebar.removeAttribute('inert');
                overlay.setAttribute('aria-hidden', 'false');
                burger.setAttribute('aria-expanded', 'true');
                document.body.classList.add('menu-open');
                drawerClose.focus();
            }
            function closeSidebar() {
                if (!sidebar.classList.contains('open')) return;
                sidebar.classList.remove('open');
                overlay.classList.remove('open');
                sidebar.setAttribute('aria-hidden', 'true');
                sidebar.setAttribute('inert', '');
                overlay.setAttribute('aria-hidden', 'true');
                burger.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('menu-open');
                if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
                    lastFocusedElement.focus();
                } else {
                    burger.focus();
                }
            }
            burger.addEventListener('click', openSidebar);
            overlay.addEventListener('click', closeSidebar);
            drawerClose.addEventListener('click', closeSidebar);
            sidebar.addEventListener('click', function (e) {
                if (e.target.closest('a')) closeSidebar();
            });
            document.addEventListener('keydown', function (e) {
                if (!sidebar.classList.contains('open')) return;
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSidebar();
                } else if (e.key === 'Tab') {
                    var focusable = sidebar.querySelectorAll('a[href], button:not([disabled]):not([hidden])');
                    var first = focusable[0];
                    var last = focusable[focusable.length - 1];
                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault(); last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault(); first.focus();
                    }
                }
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth >= 1200) closeSidebar();
            });

            document.getElementById('skip-link').addEventListener('click', function (e) {
                e.preventDefault();
                var main = document.getElementById('main');
                main.setAttribute('tabindex', '-1');
                main.focus();
            });

            /* ---------- NAVIGATION PAR HASH ---------- */
            function route() {
                var id = location.hash.replace('#', '');
                if (PAGES.indexOf(id) === -1) id = 'home';

                document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
                document.querySelectorAll('.desktop-nav a').forEach(function (a) {
                    a.classList.remove('active');
                    a.removeAttribute('aria-current');
                });

                document.getElementById('page-' + id).classList.add('active');
                var link = document.getElementById('d-' + id);
                if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }

                document.title = (id === 'home' ? '' : link ? link.textContent + ' | ' : '') + 'TECH-STONE ONE | Innovation & Solutions technologiques';
                window.scrollTo(0, 0);

                if (id === 'news') loadInternalNews();
                if (id === 'agenda') loadAgenda();
                if (id === 'projects') loadProjects();
            }
            window.addEventListener('hashchange', route);

            /* ---------- ACTUALITÉS INTERNES ---------- */
            function loadInternalNews() {
                var container = document.getElementById('internal-news-container');
                if (centralSiteContent && Array.isArray(centralSiteContent.news)) return;
                loadOnce('news', 'news?select=title,description,image_url,source&order=created_at.desc&limit=24', NEWS_FALLBACK)
                    .then(function (res) {
                        if (!res.rows.length) {
                            container.innerHTML = '<p class="empty-note">Aucune actualité interne pour le moment.</p>';
                            return;
                        }
                        container.innerHTML = res.rows.map(function (n) {
                            var img = safeImage(n.image_url);
                            return '<article class="card news-card">' +
                                (img ? '<img src="' + esc(img) + '" class="news-img" alt="' + esc(n.title) + '" loading="lazy" referrerpolicy="no-referrer">' : '') +
                                '<div class="news-card-content"><span class="news-source">' + esc(n.source || 'TS NEWS') + '</span>' +
                                '<h3>' + esc(n.title) + '</h3>' +
                                (n.description ? '<p class="muted-sm">' + esc(n.description) + '</p>' : '') + '</div></article>';
                        }).join('');
                    });
            }

            /* ---------- AGENDA ---------- */
            function parseAgendaDate(value) {
                var match = String(value || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
                if (!match) return null;
                var year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
                var date = new Date(year, month - 1, day);
                if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
                date.setHours(0, 0, 0, 0);
                return date;
            }

            function agendaItem(ev, past) {
                var d = parseAgendaDate(ev.starts_on);
                if (!d) return '';
                var month = d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase();
                return '<article class="agenda-item' + (past ? ' past' : '') + '">' +
                    '<div class="agenda-date" aria-label="' + d.toLocaleDateString('fr-FR') + '">' +
                    '<span class="agenda-day">' + d.getDate() + '</span><span class="agenda-month">' + esc(month) + '</span><span class="agenda-year">' + d.getFullYear() + '</span></div>' +
                    '<div><h4>' + esc(ev.title) + (past ? ' <small>(terminé)</small>' : '') + '</h4>' +
                    (ev.description ? '<p>' + esc(ev.description) + '</p>' : '') + '</div></article>';
            }

            function renderAgenda(rows) {
                var today = new Date();
                today.setHours(0, 0, 0, 0);
                function when(e) { return parseAgendaDate(e.starts_on); }
                var valid = rows.filter(function (e) { return e && String(e.title || '').trim() && when(e); });
                var sorted = valid.slice().sort(function (a, b) { return when(a) - when(b); });
                var upcoming = sorted.filter(function (e) { return when(e) >= today; });
                var past = sorted.filter(function (e) { return when(e) < today; }).reverse();

                var output = '<p class="agenda-sub">À venir</p>';
                output += upcoming.length
                    ? upcoming.map(function (e) { return agendaItem(e, false); }).join('')
                    : '<p class="agenda-empty">Aucun événement à venir pour le moment. Les prochaines dates seront publiées ici.</p>';
                if (past.length) {
                    output += '<p class="agenda-sub">Événements passés</p>' + past.map(function (e) { return agendaItem(e, true); }).join('');
                }
                document.getElementById('agenda-container').innerHTML = output;
            }

            function loadAgenda() {
                if (centralSiteContent && Array.isArray(centralSiteContent.agenda)) { renderAgenda(centralSiteContent.agenda); return; }
                loadOnce('agenda', 'agenda_events?select=title,description,starts_on&order=starts_on.asc&limit=200', AGENDA_FALLBACK)
                    .then(function (res) { renderAgenda(res.rows); })
                    .catch(function () { renderAgenda([]); });
            }

            /* ---------- RÉALISATIONS ---------- */
            function projectCard(p) {
                var img = safeImage(p.image_url);
                var live = safeHttps(p.live_url);
                var src = safeHttps(p.source_url);
                return '<article class="card project-card">' +
                    (img ? '<div class="project-media"><img src="' + esc(img) + '" class="project-image" alt="Aperçu du projet ' + esc(p.title) + '" loading="lazy" referrerpolicy="no-referrer"></div>' : '') +
                    '<div class="project-content"><h3>' + esc(p.title) + '</h3>' +
                    (p.description ? '<p class="muted-sm">' + esc(p.description) + '</p>' : '') +
                    '<div class="project-actions">' +
                    (live ? '<a href="' + esc(live) + '" class="btn-mini icon-action" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le projet ' + esc(p.title) + '" title="Ouvrir le projet"><i class="fas fa-globe" aria-hidden="true"></i></a>' : '') +
                    (src ? '<a href="' + esc(src) + '" class="project-source icon-action" target="_blank" rel="noopener noreferrer" aria-label="Code source GitHub de ' + esc(p.title) + '" title="Code source GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>' : '') +
                    '</div></div></article>';
            }

            function loadProjects() {
                if (centralSiteContent && Array.isArray(centralSiteContent.projects)) return;
                if (!API) return;
                var grid = document.getElementById('projects-grid');
                loadOnce('projects', 'projects?select=title,description,image_url,live_url,source_url&order=created_at.desc&limit=60', null)
                    .then(function (res) {
                        if (!res.live) return;
                        if (res.rows.length) {
                            var featured = Array.from(grid.querySelectorAll('[data-featured="true"]'));
                            var featuredTitles = featured.map(function (el) {
                                return (el.getAttribute('data-project-title') || '').trim().toLowerCase();
                            });
                            var featuredMarkup = featured.map(function (el) { return el.outerHTML; }).join('');
                            var additional = res.rows.filter(function (project) {
                                return featuredTitles.indexOf(String(project.title || '').trim().toLowerCase()) === -1;
                            });
                            grid.innerHTML = featuredMarkup + additional.map(projectCard).join('');
                        }
                    });
            }

            /* ---------- CONTENU CENTRAL ADMINISTRABLE ---------- */
            function loadCentralSiteContent() {
                if (!API) return;
                rest('site_content?select=content&id=eq.main&limit=1')
                    .then(function (rows) {
                        var data = rows && rows[0] && rows[0].content;
                        if (!data || typeof data !== 'object') return;

                        if (Array.isArray(data.news)) {
                            var newsBox = document.getElementById('internal-news-container');
                            if (newsBox) newsBox.innerHTML = data.news.map(function (n) {
                                return '<article class="card news-card"><div class="news-card-content">' +
                                    '<span class="news-source">' + esc(n.source || 'TS NEWS') + '</span>' +
                                    '<h3>' + esc(n.title || '') + '</h3>' +
                                    (n.description ? '<p class="muted-sm">' + esc(n.description) + '</p>' : '') +
                                    '</div></article>';
                            }).join('') || '<p class="empty-note">Aucune actualité publiée.</p>';
                        }

                        if (Array.isArray(data.projects)) {
                            var projectBox = document.getElementById('projects-grid');
                            if (projectBox) projectBox.innerHTML = data.projects.map(projectCard).join('') ||
                                '<p class="empty-note">Aucun projet publié.</p>';
                        }

                        if (Array.isArray(data.agenda)) renderAgenda(data.agenda);

                        if (data.siteSettings && typeof data.siteSettings === 'object') {
                            var copy = data.siteSettings;
                            var textTargets = {
                                expertiseTitle: '#expertise-title', expertiseIntro: '.section-intro',
                                eventsTitle: '#events-title', eventsIntro: '.events-intro',
                                newsTitle: '#internal-news-title', teamTitle: '.team-section-heading h2',
                                teamIntro: '.team-section-heading p', projectsTitle: '.projects-heading h2',
                                projectsIntro: '.projects-heading p', agendaTitle: '.agenda-page-heading h2',
                                manualTitle: '.manual-heading h2', contactTitle: '#page-contact .section-header h2'
                            };
                            Object.keys(textTargets).forEach(function (key) {
                                var node = document.querySelector(textTargets[key]);
                                if (node && copy[key]) node.textContent = copy[key];
                            });
                        }

                        if (Array.isArray(data.expertises)) {
                            var expertiseBox = document.querySelector('.expertise-grid');
                            if (expertiseBox) expertiseBox.innerHTML = data.expertises.map(function (item, i) {
                                return '<article class="card expertise-card"><div class="expertise-card-top">' +
                                    '<span class="expertise-icon"><i class="fas ' + esc(item.icon || 'fa-code') + '" aria-hidden="true"></i></span>' +
                                    '<span class="expertise-index">' + String(i + 1).padStart(2, '0') + '</span></div>' +
                                    '<h3>' + esc(item.title || '') + '</h3><p class="muted">' + esc(item.description || '') + '</p>' +
                                    '<span class="expertise-line" aria-hidden="true"></span></article>';
                            }).join('');
                        }

                        if (Array.isArray(data.events)) {
                            var eventsBox = document.querySelector('.events-grid');
                            if (eventsBox) eventsBox.innerHTML = data.events.map(function (item) {
                                var photo = safeImage(item.image_url);
                                var gallery = Array.isArray(item.media) ? item.media.map(function (media) {
                                    var mediaUrl = safeImage(media.url);
                                    if (!mediaUrl) return '';
                                    if (media.type === 'video') {
                                        return '<div class="event-gallery-item event-gallery-video"><video controls preload="metadata" playsinline aria-label="' + esc(media.name || ('Vidéo de ' + (item.title || 'l’événement'))) + '"><source src="' + esc(mediaUrl) + '" type="' + esc(media.mime_type || 'video/mp4') + '"></video></div>';
                                    }
                                    return '<div class="event-gallery-item"><img src="' + esc(mediaUrl) + '" alt="' + esc(media.name || ('Photo de ' + (item.title || 'l’événement'))) + '" loading="lazy"></div>';
                                }).join('') : '';
                                return '<article class="card event-card">' +
                                    ((photo || item.badge) ? '<div class="event-media">' + (photo ? '<img src="' + esc(photo) + '" class="event-img" alt="' + esc(item.title || 'Événement') + '" loading="lazy">' : '') +
                                    (item.badge ? '<span class="event-category">' + esc(item.badge) + '</span>' : '') + '</div>' : '') +
                                    '<div class="event-content"><h3>' + esc(item.title || '') + '</h3>' +
                                    '<p class="muted-sm">' + esc(item.description || '') + '</p>' +
                                    (item.detail ? '<span class="event-detail">' + esc(item.detail) + '</span>' : '') +
                                    (gallery ? '<div class="event-gallery" aria-label="Photos et vidéos de l’événement">' + gallery + '</div>' : '') +
                                    '</div></article>';
                            }).join('');
                        }

                        if (data.siteSettings && typeof data.siteSettings === 'object') {
                            var live = data.siteSettings;
                            var hero = document.querySelector('.hero-content');
                            if (hero) {
                                var kicker = hero.querySelector('.hero-kicker');
                                var heading = hero.querySelector('h1');
                                var paragraph = hero.querySelector('p');
                                if (kicker && live.kicker) kicker.textContent = live.kicker;
                                if (heading && live.title) heading.textContent = live.title;
                                if (paragraph && live.description) paragraph.textContent = live.description;
                            }
                        }

                        if (Array.isArray(data.team)) {
                            var teamBox = document.getElementById('team-list');
                            if (teamBox) {
                                teamBox.innerHTML = data.team.filter(function (m) { return m.active !== false; }).map(function (m) {
                                    var photo = safeImage(m.photo_url) || 'Tech-StoneOne.png';
                                    var github = safeHttps(m.github);
                                    var portfolio = safeHttps(m.portfolio);
                                    return '<article class="card member-card" data-role="' + esc(m.category || 'all') + '">' +
                                        '<img src="' + esc(photo) + '" class="member-photo" alt="' + esc(m.full_name || 'Membre') + '">' +
                                        '<h3>' + esc(m.full_name || '') + '</h3><p class="role">' + esc(m.role || '') + '</p>' +
                                        (m.motivation ? '<div class="dream-text">' + esc(m.motivation) + '</div>' : '') +
                                        '<div class="social-links">' +
                                        (github ? '<a href="' + esc(github) + '" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i class="fab fa-github"></i></a>' : '') +
                                        (linkedin ? '<a href="' + esc(linkedin) + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i class="fab fa-linkedin"></i></a>' : '') +
                                        (portfolio ? '<a href="' + esc(portfolio) + '" target="_blank" rel="noopener noreferrer" aria-label="Portfolio"><i class="fas fa-globe"></i></a>' : '') +
                                        '</div></article>';
                                }).join('');
                                filterTeam('all');
                            }
                        }
                    })
                    .catch(function (error) { console.warn('Contenu central indisponible :', error); });
            }

            /* ---------- FILTRE ÉQUIPE ---------- */
            function filterTeam(role) {
                var shown = 0;
                document.querySelectorAll('.filter-btn').forEach(function (b) {
                    var on = b.getAttribute('data-filter') === role;
                    b.classList.toggle('active', on);
                    b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
                document.querySelectorAll('.member-card').forEach(function (m) {
                    var ok = role === 'all' || m.getAttribute('data-role') === role;
                    m.style.display = ok ? 'block' : 'none';
                    if (ok) shown++;
                });
                document.getElementById('team-empty').hidden = shown !== 0;
            }
            document.querySelectorAll('.filter-btn').forEach(function (b) {
                b.addEventListener('click', function () { filterTeam(b.getAttribute('data-filter')); });
            });

            /* ---------- FORMULAIRE ---------- */
            var SERVICES = { 
                web: 'Développement Web & Logiciel', 
                design: 'Design & Print NFC', 
                repair: 'Systèmes IoT & Maintenance', 
                academy: 'Formation & Leadership' 
            };
            var note = document.getElementById('form-note');
            var lastSaved = '';

            function setNote(text, ok) {
                note.className = 'form-note' + (ok ? ' ok' : '');
                note.textContent = text;
            }

            function saveRequest(payload) {
                if (!API) return;
                var sig = JSON.stringify(payload);
                if (sig === lastSaved) return;
                lastSaved = sig;
                rest('client_requests', { method: 'POST', body: payload })
                    .then(function () { setNote('Demande enregistrée. Nous reviendrons vers vous rapidement.', true); })
                    .catch(function () { lastSaved = ''; });
            }

            function sendReq(type) {
                if (document.getElementById('c_site').value) return;

                var name = document.getElementById('c_name').value.trim().slice(0, 100);
                var contact = document.getElementById('c_contact').value.trim().slice(0, 150);
                var service = document.getElementById('c_service').value;
                var msg = document.getElementById('c_msg').value.trim().slice(0, 1500);

                if (!name || !msg) { setNote('Merci de remplir le nom et le message.', false); return; }
                if (Date.now() - pageLoadedAt < 3000) { setNote('Patientez un instant avant l\'envoi.', false); return; }
                if (!SERVICES[service]) return;
                setNote('', false);

                saveRequest({ name: name, service: service, contact: contact || null, message: msg });

                var label = SERVICES[service];
                var fullText = 'Tech-Stone One : ' + name + ' | ' + label + (contact ? ' | Contact : ' + contact : '') + '. Projet : ' + msg;

                if (type === 'wa') {
                    window.open('https://wa.me/243856178369?text=' + encodeURIComponent(fullText), '_blank', 'noopener,noreferrer');
                } else {
                    window.location.href = 'mailto:techstoneone@gmail.com?subject=' + encodeURIComponent('Demande ' + label) + '&body=' + encodeURIComponent(fullText);
                }
            }
            document.getElementById('requestForm').addEventListener('submit', function (e) { e.preventDefault(); sendReq('mail'); });
            document.getElementById('btn-wa').addEventListener('click', function () { sendReq('wa'); });

            /* ---------- STATUT RÉEL DU SITE ---------- */
            var statusBox = document.getElementById('system-status');
            var statusDot = document.getElementById('status-dot');
            var statusText = document.getElementById('system-latency');

            function setOffline() {
                statusDot.classList.add('off');
                statusText.textContent = 'Site hors ligne';
                statusBox.title = 'Connexion indisponible';
            }
            function ping() {
                if (!navigator.onLine) { setOffline(); return; }
                var t = performance.now();
                fetch('manifest.json?_=' + Date.now(), { cache: 'no-store' })
                    .then(function (r) {
                        if (!r.ok) throw new Error('HTTP ' + r.status);
                        statusDot.classList.remove('off');
                        statusText.textContent = 'Site accessible · ' + Math.round(performance.now() - t) + 'ms';
                        statusBox.title = 'Site accessible';
                    })
                    .catch(setOffline);
            }
            window.addEventListener('online', ping);
            window.addEventListener('offline', setOffline);
            ping();
            setInterval(ping, 20000);

            /* ---------- INSTALLATION PWA ---------- */
            var deferredPrompt = null;
            window.addEventListener('beforeinstallprompt', function (e) {
                e.preventDefault();
                deferredPrompt = e;
                document.querySelectorAll('.install-btn').forEach(function (b) { b.hidden = false; });
            });
            document.querySelectorAll('.install-btn').forEach(function (b) {
                b.addEventListener('click', function () {
                    if (!deferredPrompt) return;
                    deferredPrompt.prompt();
                    deferredPrompt.userChoice.then(function () {
                        deferredPrompt = null;
                        document.querySelectorAll('.install-btn').forEach(function (x) { x.hidden = true; });
                    });
                });
            });
            window.addEventListener('appinstalled', function () {
                document.querySelectorAll('.install-btn').forEach(function (x) { x.hidden = true; });
            });

            /* ---------- SERVICE WORKER ---------- */
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('sw.js').catch(function (err) { console.log(err); });
            }

            /* ---------- PHOTOS : image de secours si la photo est absente ---------- */
            document.querySelectorAll('.member-photo').forEach(function (img) {
                img.addEventListener('error', function () {
                    if (img.getAttribute('data-fallback')) return;
                    img.setAttribute('data-fallback', '1');
                    img.src = 'Tech-StoneOne.png';
                });
            });

            filterTeam('all');
            loadCentralSiteContent();
            // Actualise les pages déjà ouvertes après une publication faite depuis l'administration.
            window.setInterval(loadCentralSiteContent, 15000);
            route();
        })();