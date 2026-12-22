(function () {
    'use strict';

    const { el, fmtDate, toast } = TS1;
    const app = document.getElementById('app');
    const POLES = { 
        web: 'Web Dev', 
        design: 'Design', 
        elec: 'Électronique & IoT', 
        market: 'Marketing',
        academy: 'Academy & Leadership'
    };

    function section(title, content) {
        return el('section', {}, el('h2', { class: 'section-title', text: title }), content);
    }

    function emptyBox(text) { return el('div', { class: 'empty', text }); }

    function liveView(live) {
        if (!live || !live.active) return null;
        const url = TS1.safeHttps(live.url);
        if (!url || !live.title) return null;
        return el('section', { class: 'live', 'aria-label': 'Formation en direct' },
            el('span', { class: 'tag', text: 'FORMATION EN DIRECT • CODE, IoT & LEADERSHIP' }),
            el('h2', { text: live.title }),
            live.description ? el('p', { class: 'dim', text: live.description }) : null,
            el('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener noreferrer', text: 'Rejoindre la formation' }));
    }

    function linksView(links) {
        const valid = links.filter(l => TS1.safeHttps(l.url));
        if (!valid.length) return emptyBox('Aucun lien interne pour le moment.');
        return el('div', { class: 'links' }, valid.map(l =>
            el('a', { class: 'btn', href: TS1.safeHttps(l.url), target: '_blank', rel: 'noopener noreferrer', text: l.label })));
    }

    function manualView(sections, user) {
        const general = sections.filter(s => Number(s.position) < 100);
        const rules = sections.filter(s => Number(s.position) >= 100);
        const wm = Array(16).fill('CONFIDENTIEL TS1 · ' + user.email).join('   ');
        const escapeHtml = value => String(value || '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
        const exportPdf = (title, items, filename) => {
            const popup = window.open('', '_blank');
            if (!popup) { toast('Autorisez les fenêtres pop-up pour exporter le PDF.', 'err'); return; }
            const body = items.map(item => '<section><h2>' + escapeHtml(item.title) + '</h2><p>' + escapeHtml(item.body) + '</p></section>').join('');
            popup.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + escapeHtml(filename) + '</title><style>@page{size:A4;margin:20mm}body{font:11pt/1.65 Arial,sans-serif;color:#182536;max-width:850px;margin:25px auto;padding:0 25px}header{border-bottom:3px solid #126bd1;padding:0 0 18px;margin-bottom:25px}header small{color:#1769bd;letter-spacing:.12em;font-weight:bold}h1{font-size:24pt;margin:10px 0 4px}h2{font-size:14pt;color:#14579a;margin:24px 0 8px}p{white-space:pre-wrap;margin:0}.stamp{margin-top:35px;padding-top:12px;border-top:1px solid #ccd6e2;color:#68778a;font-size:9pt}@media print{body{margin:0;padding:0}}</style></head><body><header><small>TECH-STONE ONE · DOCUMENT INTERNE</small><h1>' + escapeHtml(title) + '</h1><p>Vision • Innovation • Réalisation</p></header>' + body + '<p class="stamp">Copie réservée aux membres autorisés · ' + escapeHtml(user.email) + '</p><script>window.onload=function(){window.print();};<\/script></body></html>');
            popup.document.close();
        };
        const documentCard = (title, description, count, icon, action) => el('article', { class: 'manual-document-card' },
            el('div', { class: 'manual-document-icon' }, el('i', { class: 'fa-solid ' + icon })),
            el('div', { class: 'manual-document-copy' }, el('h3', { text: title }), el('p', { text: description }), el('small', { text: count + ' rubriques disponibles' })),
            el('button', { type: 'button', class: 'btn primary', onclick: action }, el('i', { class: 'fa-solid fa-file-pdf' }), el('span', { text: 'Télécharger en PDF' }))
        );
        const sectionList = items => el('div', { class: 'manual-section-list' }, items.map((item, index) =>
            el('details', { class: 'manual-section-item' },
                el('summary', {}, el('span', { class: 'manual-index', text: String(index + 1).padStart(2, '0') }), el('strong', { text: item.title })),
                el('p', { text: item.body })
            )
        ));
        const view = el('section', { class: 'manual-library' },
            el('div', { class: 'manual-library-hero' },
                el('span', { class: 'eyebrow', text: 'BIBLIOTHÈQUE INSTITUTIONNELLE' }),
                el('h2', { text: 'Manuels & documents de référence' }),
                el('p', { text: 'Consultez les règles, les orientations et les informations de référence de TECH-STONE ONE. Les documents sont réservés aux membres autorisés.' }),
                el('span', { class: 'manual-confidentiality' }, el('i', { class: 'fa-solid fa-shield-halved' }), ' Accès interne sécurisé')
            ),
            el('div', { class: 'manual-documents-grid' },
                documentCard('Manuel général de référence', 'Identité, vision, organisation, services, projets et orientations de l’entreprise.', general.length, 'fa-book-open', () => exportPdf('Manuel général de référence', general, 'Manuel général TECH-STONE ONE')),
                documentCard('Règlement intérieur', 'Cadre de fonctionnement, de conduite, de responsabilité et de discipline.', rules.length, 'fa-scale-balanced', () => exportPdf('Règlement intérieur', rules, 'Règlement intérieur TECH-STONE ONE'))
            ),
            el('section', { class: 'manual-reading-panel' },
                el('div', { class: 'manual-reading-heading' }, el('div', {}, el('h3', { text: 'Consulter les rubriques' }), el('p', { text: 'Ouvrez une rubrique pour lire son contenu.' }))),
                el('div', { class: 'manual-tabs' },
                    el('div', { class: 'manual-subheading', text: 'Manuel général' }), sectionList(general),
                    el('div', { class: 'manual-subheading', text: 'Règlement intérieur' }), sectionList(rules)
                )
            ),
            el('p', { class: 'manual-confidential-note' }, el('i', { class: 'fa-solid fa-lock' }), ' Document interne. Toute diffusion externe doit être autorisée par la direction.')
        );
        return view;
    }

    function videosView(videos) {
        if (!videos.length) return emptyBox('Aucun replay disponible pour le moment.');
        return el('div', { class: 'videos' }, videos.map(v => {
            const thumb = TS1.safeImage(v.thumb_url);
            const link = TS1.safeHttps(v.video_url);
            const meta = [v.recorded_on ? 'Enregistré le ' + fmtDate(v.recorded_on) : '', v.duration || ''].filter(Boolean).join(' • ');
            return el('article', { class: 'video' },
                el('div', { class: 'thumb' }, thumb ? el('img', { src: thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : null),
                el('div', { class: 'video-body' },
                    v.tag ? el('span', { class: 'badge info', text: v.tag }) : null,
                    el('h3', { text: v.title }),
                    meta ? el('p', { class: 'dim', text: meta }) : null,
                    link ? el('a', { href: link, target: '_blank', rel: 'noopener noreferrer', text: 'Visionner le replay →' }) : null));
        }));
    }

    function statsView(stats) {
        if (!stats.length) return null;
        return el('div', { class: 'stats' }, stats.map(s => el('div', { class: 'stat' }, el('b', { text: s.value }), el('span', { class: 'dim', text: s.label }))));
    }

    async function start({ profile, user }) {
        if (profile.admin_access) {
            const choice = el('main', { class: 'wrap role-choice' },
                el('section', { class: 'panel stack' },
                    el('div', { class: 'brand' },
                        el('img', { src: 'logo-officiel.jpg', alt: 'Tech-Stone One', width: '42', height: '42' }),
                        el('strong', { text: 'TECH-STONE ONE · Accès direction' })),
                    el('h1', { text: 'Bienvenue ' + (profile.full_name || user.email) }),
                    el('p', { class: 'dim', text: 'Choisissez votre espace de travail.' }),
                    el('button', { type: 'button', class: 'btn primary', text: 'Entrer dans l’espace membre', onclick: () => renderWorkspace({ profile, user }) }),
                    el('a', { class: 'btn', href: 'Admin.html', text: 'Ouvrir la page Administrateur' })
                ));
            app.replaceChildren(choice);
            return;
        }
        renderWorkspace({ profile, user });
    }

    async function renderWorkspace({ profile, user }) {
        TS1.idleLogout(60);
        const sb = TS1.sb;

        const tools = el('div', { class: 'tools' },
            profile.admin_access ? el('a', { class: 'btn primary sm', href: 'Admin.html', text: 'Administrateur' }) : null,
            el('a', { class: 'btn ghost sm', href: 'index.html', text: 'Site public' }),
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Mot de passe', onclick: () => TS1.openPasswordDialog() }),
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Déconnexion', onclick: () => TS1.signOut() }));

        const header = el('header', { class: 'top' },
            el('div', { class: 'brand' }, el('img', { src: 'logo-officiel.jpg', alt: '', width: '34', height: '34' }), el('strong', { text: 'TS1 · Espace membre & collaboratif' })),
            tools);

        const content = el('main', { class: 'wrap', id: 'main' }, el('p', { class: 'dim', text: 'Chargement…' }));
        app.replaceChildren(header, content);

        const [live, links, manual, videos, stats] = await Promise.all([
            sb.from('academy_live').select('*').eq('id', 1).maybeSingle(),
            sb.from('internal_links').select('*').order('position'),
            sb.from('manual_sections').select('*').order('position'),
            sb.from('academy_videos').select('*').eq('published', true).order('recorded_on', { ascending: false }),
            sb.from('academy_stats').select('*').order('position')
        ]);

        [live, links, manual, videos, stats].forEach(r => { if (r.error) toast('Chargement partiel : ' + r.error.message, 'err'); });

        const hello = el('div', { class: 'hello' },
            el('h1', { text: 'Bonjour ' + (profile.full_name || user.email) }),
            profile.title ? el('span', { class: 'badge info', text: profile.title }) : null,
            profile.pole ? el('span', { class: 'badge', text: POLES[profile.pole] || profile.pole }) : null,
            el('span', { class: 'badge ' + (profile.role === 'direction' ? 'ok' : ''), text: profile.admin_access ? 'Direction & Leadership' : (profile.title || 'Membre') }));

        content.replaceChildren(
            hello,
            liveView(live.data),
            section('Liens de réunion & collaboration', linksView(links.data || [])),
            section('Manuel opérationnel, IoT & Leadership', manualView(manual.data || [], user)),
            section('TS1 Academy • Replays & Formations (Code, IoT, Design)', videosView(videos.data || [])),
            statsView(stats.data || []));
    }

    TS1.authGate({
        root: app,
        title: 'Espace membre',
        subtitle: 'Connectez-vous avec votre compte Tech-Stone One.',
        roles: ['membre', 'direction'],
        denyMessage: 'Votre compte n\'a pas accès à cet espace.',
        onReady: start
    });
})();