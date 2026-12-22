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
        if (!sections.length) return emptyBox('Le manuel n\'est pas encore publié.');
        const wm = Array(16).fill('CONFIDENTIEL TS1 · ' + user.email + '        CONFIDENTIEL TS1 · ' + user.email).join('\n');
        const paper = el('div', { class: 'paper', 'data-wm': wm },
            sections.map(s => el('div', { class: 'rule' }, el('h3', { text: s.title }), el('p', { text: s.body }))),
            el('p', { style: 'font-size:.8rem;color:#64748b;position:relative;z-index:1', text: 'Document à usage exclusif des membres et leaders de Tech-Stone One. Diffusion interdite.' }));
        const download = el('button', { type: 'button', class: 'btn primary', text: 'Télécharger le manuel en PDF' });
        download.onclick = () => {
            const popup = window.open('', '_blank');
            if (!popup) { toast('Autorisez les fenêtres pop-up pour exporter le PDF.', 'err'); return; }
            const escapeHtml = value => String(value || '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
            const body = sections.map(s => '<section><h2>' + escapeHtml(s.title) + '</h2><p>' + escapeHtml(s.body) + '</p></section>').join('');
            popup.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Manuel interne - Tech-Stone One</title><style>body{font:15px/1.65 Arial,sans-serif;color:#172033;max-width:850px;margin:40px auto;padding:0 28px}h1{font-size:25px;border-bottom:2px solid #1769c2;padding-bottom:12px}h2{font-size:18px;margin-top:25px;color:#164d88}p{white-space:pre-wrap}.conf{margin-top:35px;color:#667085;font-size:11px}@media print{body{margin:15mm auto}}</style></head><body><h1>TECH-STONE ONE — Manuel interne &amp; Leadership</h1>' + body + '<p class="conf">Document confidentiel réservé aux membres autorisés.</p><script>window.onload=function(){window.print();};<\/script></body></html>');
            popup.document.close();
        };
        return el('div', { class: 'stack' }, download, paper);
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