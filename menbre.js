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

    async function projectWorkspaceView(user) {
        const sb = TS1.sb;
        const membershipResult = await sb.from('project_memberships').select('project_key,role').eq('user_id', user.id);
        if (membershipResult.error) return section('Espace de travail des projets', emptyBox('Impossible de charger vos projets pour le moment.'));
        const memberships = membershipResult.data || [];
        if (!memberships.length) return section('Espace de travail des projets', emptyBox('Aucun projet ne vous a encore été attribué. La direction pourra vous ajouter à un espace de projet.'));
        const central = await sb.from('site_content').select('content').eq('id', 'main').maybeSingle();
        const projects = central.data && central.data.content && Array.isArray(central.data.content.projects) ? central.data.content.projects : [];
        const cards = await Promise.all(memberships.map(async membership => {
            const project = projects.find(p => String(p.id) === String(membership.project_key)) || { id: membership.project_key, title: 'Projet ' + membership.project_key, description: '' };
            const [tasksResult, messagesResult] = await Promise.all([
                sb.from('project_tasks').select('*').eq('project_key', membership.project_key).order('created_at', { ascending: false }),
                sb.from('project_messages').select('id,user_id,body,created_at').eq('project_key', membership.project_key).order('created_at', { ascending: false }).limit(40)
            ]);
            const tasks = tasksResult.data || [];
            const messages = (messagesResult.data || []).reverse();
            const filesResult = await sb.from('project_files').select('id,file_name,file_url,user_id,created_at').eq('project_key', membership.project_key).order('created_at', { ascending: false });
            const files = filesResult.data || [];
            if (tasksResult.error) toast('Tâches non chargées pour ' + (project.title || membership.project_key) + '.', 'err');
            if (messagesResult.error) toast('Discussion non chargée pour ' + (project.title || membership.project_key) + '.', 'err');
            if (filesResult.error) toast('Livrables non chargés pour ' + (project.title || membership.project_key) + '.', 'err');
            const fileList = el('div', { class: 'workspace-file-list' });
            const renderFiles = () => fileList.replaceChildren(...(filesResult.error ? [emptyBox('Les livrables sont temporairement indisponibles. Réessayez plus tard.')] : files.length ? files.map(file => el('div', { class: 'workspace-file-row' },
                el('span', {}, el('i', { class: 'fa-solid fa-file-lines' }), el('strong', { text: file.file_name }), el('small', { text: 'Ajouté le ' + fmtDate(file.created_at) })),
                el('button', { type: 'button', class: 'btn ghost sm', text: 'Télécharger', onclick: async () => {
                    const signed = await sb.storage.from('ts1-project-deliverables').createSignedUrl(file.file_url, 90);
                    if (signed.error) { toast('Téléchargement impossible : ' + signed.error.message, 'err'); return; }
                    window.open(signed.data.signedUrl, '_blank', 'noopener');
                } })
            )) : [emptyBox('Aucun livrable déposé.')]));
            renderFiles();
            const fileInput = el('input', { type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.webp,.txt,.docx,.xlsx,.pptx,.zip,application/pdf,image/png,image/jpeg,image/webp,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/zip' });
            const uploadButton = el('button', { type: 'button', class: 'btn primary', text: 'Déposer un livrable' });
            uploadButton.onclick = async () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) { toast('Sélectionnez un fichier.', 'err'); return; }
                if (file.size > 25 * 1024 * 1024) { toast('Le fichier dépasse la limite de 25 Mo.', 'err'); return; }
                const allowedTypes = ['application/pdf','image/png','image/jpeg','image/webp','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/zip'];
                const allowedExtensions = ['pdf','png','jpg','jpeg','webp','txt','docx','xlsx','pptx','zip'];
                const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
                if (!(allowedTypes.includes(file.type) || allowedExtensions.includes(extension))) { toast('Format non accepté. Utilisez PDF, image, TXT, DOCX, XLSX, PPTX ou ZIP.', 'err'); return; }
                uploadButton.disabled = true;
                const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                const path = membership.project_key + '/' + user.id + '/' + Date.now() + '_' + safeName;
                const uploaded = await sb.storage.from('ts1-project-deliverables').upload(path, file, { upsert: false });
                if (uploaded.error) { uploadButton.disabled = false; toast('Dépôt impossible : ' + uploaded.error.message, 'err'); return; }
                const saved = await sb.from('project_files').insert({ project_key: membership.project_key, user_id: user.id, file_name: file.name, file_url: path }).select().single();
                uploadButton.disabled = false;
                if (saved.error) { await sb.storage.from('ts1-project-deliverables').remove([path]); toast('Enregistrement impossible : ' + saved.error.message, 'err'); return; }
                files.unshift(saved.data); renderFiles(); fileInput.value = ''; toast('Livrable déposé.', 'ok');
            };
            const taskList = tasksResult.error ? emptyBox('Les tâches sont temporairement indisponibles. Réessayez plus tard.') : tasks.length ? el('div', { class: 'workspace-task-list' }, tasks.map(task => {
                const status = el('select', { class: 'workspace-task-status', value: task.status },
                    el('option', { value: 'todo', text: 'À faire' }), el('option', { value: 'in_progress', text: 'En cours' }),
                    el('option', { value: 'blocked', text: 'Bloquée' }), el('option', { value: 'done', text: 'Terminée' }));
                status.disabled = task.assigned_to !== user.id;
                status.onchange = async () => {
                    const result = await sb.from('project_tasks').update({ status: status.value, updated_at: new Date().toISOString() }).eq('id', task.id);
                    if (result.error) { toast('Mise à jour impossible : ' + result.error.message, 'err'); status.value = task.status; }
                    else { task.status = status.value; toast('État de la tâche mis à jour.', 'ok'); }
                };
                return el('article', { class: 'workspace-task' },
                    el('div', {}, el('strong', { text: task.title }), task.description ? el('p', { class: 'dim', text: task.description }) : null,
                        task.due_date ? el('small', { text: 'Échéance : ' + fmtDate(task.due_date) }) : null), status);
            })) : emptyBox('Aucune tâche attribuée pour le moment.');
            const discussion = el('div', { class: 'workspace-discussion' },
                messagesResult.error ? emptyBox('La discussion est temporairement indisponible. Réessayez plus tard.') : messages.length ? messages.map(message => el('article', { class: 'workspace-message' },
                    el('small', { text: message.user_id === user.id ? 'Vous' : 'Membre du projet' }),
                    el('p', { text: message.body }), el('time', { text: fmtDate(message.created_at) }
                ))) : emptyBox('Aucun échange pour le moment.'));
            const messageInput = el('textarea', { rows: 2, placeholder: 'Écrire un message à l’équipe…', maxlength: '5000' });
            const send = el('button', { type: 'button', class: 'btn primary', text: 'Envoyer' });
            send.onclick = async () => {
                const body = messageInput.value.trim();
                if (!body) return;
                send.disabled = true;
                const result = await sb.from('project_messages').insert({ project_key: membership.project_key, user_id: user.id, body });
                send.disabled = false;
                if (result.error) { toast('Message non envoyé : ' + result.error.message, 'err'); return; }
                messageInput.value = '';
                toast('Message envoyé à l’équipe.', 'ok');
                const updated = await sb.from('project_messages').select('id,user_id,body,created_at').eq('project_key', membership.project_key).order('created_at', { ascending: false }).limit(40);
                if (!updated.error) discussion.replaceChildren(...updated.data.reverse().map(message => el('article', { class: 'workspace-message' }, el('small', { text: message.user_id === user.id ? 'Vous' : 'Membre du projet' }), el('p', { text: message.body }), el('time', { text: fmtDate(message.created_at) }))));
            };
            return el('article', { class: 'workspace-project-card' },
                el('header', {}, el('div', {}, el('span', { class: 'eyebrow', text: 'ESPACE PROJET' }), el('h3', { text: project.title }), project.description ? el('p', { class: 'dim', text: project.description }) : null),
                    el('span', { class: 'badge info', text: membership.role === 'lead' ? 'Responsable' : 'Membre' })),
                el('div', { class: 'workspace-columns' },
                    el('section', { class: 'workspace-subpanel' }, el('h4', { text: 'Tâches de l’équipe' }), taskList),
                    el('section', { class: 'workspace-subpanel' }, el('h4', { text: 'Discussion du projet' }), discussion,
                        el('div', { class: 'workspace-composer' }, messageInput, send)),
                    el('section', { class: 'workspace-subpanel workspace-files-panel' }, el('h4', { text: 'Documents & livrables' }), fileList, el('div', { class: 'workspace-composer' }, fileInput, uploadButton))
                )
            );
        }));
        return section('Espace de travail des projets', el('div', { class: 'workspace-project-list' }, cards));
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
        const roleLabels = { direction: 'Président / Direction', vice_president: 'Vice-président', secretaire: 'Secrétaire', membre: 'Membre' };
        const isCEOResult = await TS1.sb.rpc('is_ceo');
        const isCEO = !isCEOResult.error && isCEOResult.data === true;
        const isOperationalChamber = !!(profile.active && profile.admin_chamber_access &&
            ['secretaire', 'vice_president'].includes(profile.role));
        const canOpenAdmin = isCEO || isOperationalChamber;
        const displayName = String(profile.full_name || user.email || 'Membre TS1').trim();
        const emailPrefix = String(user.email || '').split('@')[0].toLowerCase();
        const emailRoleHint = emailPrefix.startsWith('ceo') ? 'direction' :
            (emailPrefix.startsWith('vice-president') || emailPrefix.startsWith('vice_president') ? 'vice_president' :
            (emailPrefix.startsWith('secretaire') || emailPrefix.startsWith('secrétaire') ? 'secretaire' : 'membre'));
        if (emailRoleHint !== profile.role && !(emailRoleHint === 'direction' && isCEO)) {
            toast('Le rôle du compte est vérifié à partir du profil autorisé par la direction. Contactez le PDG si votre adresse ou votre rôle semble incorrect.', 'err');
        }
        const choice = el('main', { class: 'wrap role-choice member-entry-choice' },
            el('section', { class: 'panel stack' },
                el('div', { class: 'brand' },
                    el('img', { src: 'logo-officiel.jpg', alt: 'Tech-Stone One', width: '42', height: '42' }),
                    el('strong', { text: 'TECH-STONE ONE · Espace de travail' })),
                el('span', { class: 'eyebrow', text: 'IDENTITÉ DU COMPTE CONFIRMÉE' }),
                el('h1', { text: 'Bienvenue ' + displayName }),
                el('p', { class: 'dim', text: roleLabels[profile.role] || 'Membre' }),
                el('p', { class: 'dim', text: 'Choisissez l’espace dans lequel vous souhaitez continuer.' }),
                el('button', { type: 'button', class: 'btn primary', text: 'Ouvrir mon espace membre', onclick: () => renderWorkspace({ profile, user }) }),
                canOpenAdmin ? el('a', { class: 'btn', href: 'Admin.html', text: isCEO ? 'Ouvrir la première chambre · Direction' : 'Ouvrir la deuxième chambre · Administration' }) : null,
                !canOpenAdmin ? el('p', { class: 'dim', text: 'L’accès administratif n’a pas été accordé à ce compte. Seul l’espace membre est disponible.' }) : null,
                isCEO ? el('p', { class: 'dim', text: 'Vous disposez des droits de la première chambre et pouvez gérer les autorisations administratives.' }) :
                    isOperationalChamber ? el('p', { class: 'dim', text: 'Votre accès est limité à la deuxième chambre. Les approbations réservées au PDG restent inaccessibles.' }) : null
            ));
        app.replaceChildren(choice);
    }


    async function externalMissionsView(user) {
        const sb = TS1.sb;
        const result = await sb.from('external_missions')
            .select('id,title,objective,instructions,questions,requirements,prohibited_commitments,scope_limits,status,created_at,accepted_at,external_collaborators(name,organization,country,contact_channel)')
            .eq('assigned_to', user.id).order('created_at', { ascending: false });
        if (result.error) return section('Relations & collaborations externes', emptyBox('Impossible de charger vos missions externes pour le moment.'));
        const missions = result.data || [];
        if (!missions.length) return section('Relations & collaborations externes', emptyBox('Aucune mission externe ne vous a été confiée.'));
        const cards = missions.map(mission => {
            const partner = mission.external_collaborators || {};
            const statusLabel = {pending_acceptance:'À lire et accepter',accepted:'Mission acceptée',closed:'Mission clôturée',revoked:'Autorisation retirée'}[mission.status] || mission.status;
            const details = el('div', { class: 'external-mission-details' },
                el('p', {}, el('strong', { text: 'Objectif : ' }), mission.objective),
                el('p', {}, el('strong', { text: 'Instructions : ' }), mission.instructions),
                mission.questions ? el('p', {}, el('strong', { text: 'Questions à poser : ' }), mission.questions) : null,
                mission.requirements ? el('p', {}, el('strong', { text: 'Éléments à clarifier : ' }), mission.requirements) : null,
                mission.prohibited_commitments ? el('p', {}, el('strong', { text: 'Engagements interdits : ' }), mission.prohibited_commitments) : null,
                mission.scope_limits ? el('p', {}, el('strong', { text: 'Limites de la mission : ' }), mission.scope_limits) : null
            );
            const accept = el('button', { type:'button', class:'btn primary', text:'Accepter la mission' });
            accept.onclick = async () => {
                if (!window.confirm('Confirmez-vous avoir lu et accepté toutes les instructions et limites de cette mission ?')) return;
                accept.disabled = true;
                const saved = await sb.from('external_missions').update({status:'accepted',accepted_at:new Date().toISOString(),updated_at:new Date().toISOString()})
                    .eq('id',mission.id).eq('status','pending_acceptance');
                if (saved.error) { accept.disabled=false; toast('Acceptation impossible : '+saved.error.message,'err'); return; }
                mission.status='accepted'; accept.remove();
                card.querySelector('.external-mission-status').textContent='Mission acceptée';
                toast('Mission acceptée. La direction peut suivre votre prise en charge.','ok');
            };
            const card = el('article',{class:'external-mission-card'},
                el('header',{},el('div',{},el('span',{class:'eyebrow',text:'MISSION EXTERNE'}),el('h3',{text:mission.title}),el('p',{class:'dim',text:[partner.name,partner.organization,partner.country].filter(Boolean).join(' · ')})),
                    el('span',{class:'badge info external-mission-status',text:statusLabel})),
                details,
                mission.status==='pending_acceptance' ? el('div',{class:'external-mission-actions'},accept) :
                    mission.status==='accepted' ? el('p',{class:'dim',text:'Les instructions sont validées. Le canal de communication externe sera activé selon le mode d’accès défini par la direction.'}) : null
            );
            return card;
        });
        return section('Relations & collaborations externes',el('div',{class:'external-mission-list'},cards));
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

        const [live, links, manual, videos, stats, projectWorkspace, externalMissions] = await Promise.all([
            sb.from('academy_live').select('*').eq('id', 1).maybeSingle(),
            sb.from('internal_links').select('*').order('position'),
            sb.from('manual_sections').select('*').order('position'),
            sb.from('academy_videos').select('*').eq('published', true).order('recorded_on', { ascending: false }),
            sb.from('academy_stats').select('*').order('position'),
            projectWorkspaceView(user),
            externalMissionsView(user)
        ]);

        [live, links, manual, videos, stats].forEach(r => { if (r.error) toast('Chargement partiel : ' + r.error.message, 'err'); });

        const cleanLabel = value => {
            const label = String(value == null ? '' : value).trim();
            return !label || label.toLowerCase() === 'null' || label.toLowerCase() === 'undefined' ? '' : label;
        };
        const displayName = cleanLabel(profile.full_name) || cleanLabel(user.email) || 'Membre TS1';
        const roleLabels = { direction: 'Direction', membre: 'Membre', secretaire: 'Secrétaire', vice_president: 'Vice-président' };
        const titleLabel = cleanLabel(profile.title);
        const hello = el('section', { class: 'hello member-welcome' },
            el('div', { class: 'member-welcome-copy' },
                el('span', { class: 'member-eyebrow', text: 'ESPACE COLLABORATIF · TECH-STONE ONE' }),
                el('h1', { text: 'Bonjour,' }),
                el('p', { class: 'member-welcome-name', text: displayName }),
                el('p', { class: 'member-welcome-subtitle', text: 'Retrouvez ici vos réunions, vos projets et vos ressources de travail.' })),
            el('div', { class: 'member-welcome-badges' },
                el('span', { class: 'badge info', text: roleLabels[profile.role] || 'Membre' }),
                titleLabel ? el('span', { class: 'badge', text: titleLabel }) : null,
                cleanLabel(profile.pole) ? el('span', { class: 'badge', text: POLES[profile.pole] || cleanLabel(profile.pole) }) : null));

        content.replaceChildren(
            hello,
            liveView(live.data),
            section('Liens de réunion & collaboration', linksView(links.data || [])),
            projectWorkspace,
            externalMissions,
            section('Manuel opérationnel, IoT & Leadership', manualView(manual.data || [], user)),
            section('TS1 Academy • Replays & Formations (Code, IoT, Design)', videosView(videos.data || [])),
            statsView(stats.data || []));
    }

    TS1.authGate({
        root: app,
        title: 'Espace membre',
        subtitle: 'Connectez-vous avec votre compte Tech-Stone One.',
        roles: ['membre', 'direction', 'secretaire', 'vice_president'],
        denyMessage: 'Votre compte n\'a pas accès à cet espace.',
        onReady: start
    });
})();