(() => {
  'use strict';

  const { el, toast, fmtDate } = TS1;
  const app = document.getElementById('app');

  // --- SOURCE DE VÉRITÉ SYNCHRONISÉE AVEC LE SITE OFFICIEL ---
  const STORAGE_KEY = 'ts1_admin_data_v1';

  function getAppData() {
    const defaultData = {
      siteSettings: { kicker: 'TECHNOLOGIE · INNOVATION · DIVERSITÉ', title: 'Construire aujourd’hui les solutions de demain.', description: 'TECH-STONE ONE réunit la technologie, la créativité et le partage des compétences pour faire avancer les idées.', expertiseTitle: 'Nos domaines d’expertise', expertiseIntro: 'Des compétences complémentaires pour transformer les idées en solutions concrètes.', eventsTitle: 'Événements à la une', eventsIntro: 'Découvrez les projets et les initiatives qui font vivre notre communauté.', newsTitle: 'Nouvelles internes', teamTitle: 'Notre équipe', teamIntro: 'Découvrez les personnes qui contribuent à nos projets, à notre innovation et au développement de Tech-Stone One.', projectsTitle: 'Nos réalisations', projectsIntro: 'Découvrez quelques solutions et plateformes développées au sein de Tech-Stone One.', agendaTitle: 'Calendrier & agenda', manualTitle: 'Manuel Opérationnel Interne', contactTitle: 'Contact & Devis' },
      live: { 
        active: true, 
        title: 'Session Live Academy', 
        description: 'Cours interactif en direct sur les architectures web.', 
        url: 'https://meet.google.com/' 
      },
      videos: [
        { id: 'v1', title: 'Maîtriser les Progressive Web Apps', tag: 'Code', recorded_on: '2026-06-01', video_url: '', description: 'Formation complète PWA' }
      ],
      expertises: [
        { id: 'e1', title: 'Développement web & logiciel', description: 'Création de solutions cloud, d’applications performantes et d’architectures modernes.', icon: 'fa-laptop-code' },
        { id: 'e2', title: 'Design & solutions NFC', description: 'Identité visuelle, interfaces graphiques et solutions modernes de contrôle d’accès.', icon: 'fa-id-badge' },
        { id: 'e3', title: 'Systèmes IoT & embarqués', description: 'Diagnostic, maintenance électronique et conception d’objets connectés intelligents.', icon: 'fa-microchip' },
        { id: 'e4', title: 'TS1 Academy & leadership', description: 'Formation aux langages de programmation et accompagnement au leadership d’équipe.', icon: 'fa-graduation-cap' }
      ],
      events: [
        { id: 'ev1', title: 'EduSearch', badge: 'PROJET', description: 'Présentation de notre plateforme éducative et de ses outils de recherche intelligents.', image_url: 'projets/EduSearch.png', detail: 'Innovation éducative' },
        { id: 'ev2', title: 'Atelier Code & Leadership', badge: 'FORMATION', description: 'Session interne consacrée au développement avancé et à l’animation d’équipes performantes.', image_url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=900&q=80', detail: 'Compétences & collaboration' }
      ],
      news: [
        { id: 'n1', title: 'Lancement de la plateforme TS-Translater', source: 'TS NEWS', description: 'Traduction pour les langues nationales de la RDC.' }
      ],
      projects: [
        { id: 'p1', title: 'EduSearch AI', description: 'Moteur de recherche éducatif avec synthèse vocale.', live_url: '#', source_url: '#' },
        { id: 'p2', title: 'DEV-DIC', description: 'Dictionnaire interactif pour développeurs.', live_url: '#', source_url: '#' }
      ],
      agenda: [
        { id: 'a1', title: 'Soutenance de projet UDBL', starts_on: '2026-06-15', description: 'Présentation des prototypes smart campus.' }
      ],
      team: [
        { id: 't1', full_name: 'Ngoy Wa Banza Pierre (CEO)', email: 'ceo2705@gmail.com', role: 'Développeur Web & Leader Fondateur', pole: 'Web Dev', category: 'web', photo_url: 'image/PDG.jpeg', motivation: 'Innover et guider avec vision pour faire avancer la technologie.', github: 'https://github.com/PIERRESTONE260', linkedin: 'https://www.linkedin.com/in/pierre-ngoy-wa-banza-7b5b8b1b2/', portfolio: 'https://pierrestone.netlify.app', active: true },
        { id: 't2', full_name: 'Wanzire Guy-Arthur (DG)', email: '', role: 'Technicien IoT & Embarqué', pole: 'Électronique & IoT', category: 'elec', photo_url: 'image/wanzire.jpeg', motivation: 'Concevoir l’avenir par les systèmes connectés et l’électronique.', github: 'https://github.com/24wv439si-Wanz/', linkedin: '', portfolio: '', active: true },
        { id: 't3', full_name: 'Kahasha Elie (DM)', email: '', role: 'Directeur Marketing', pole: 'Marketing', category: 'market', photo_url: 'image/DM..jpeg', motivation: 'Passionné par la conception, l’innovation et la recherche de solutions durables.', github: '', linkedin: '', portfolio: '', active: true }
      ],
      manual: `# Manuel Interne & Leadership - Tech-Stone One\n\n## 1. Vision\nTech-Stone One a pour mission de révolutionner le développement logiciel en République Démocratique du Congo.\n\n## 2. Pôles & Organisation\n- Pôle Développement\n- Pôle Design\n- Pôle IoT & Électronique\n- Pôle Marketing`,
      links: [
        { label: 'Site Principal', url: 'index.html' },
        { label: 'Dépôt GitHub', url: 'https://github.com' }
      ]
    };

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
      return defaultData;
    }
    try { return JSON.parse(saved); } catch (e) { return defaultData; }
  }

  let saveQueue = Promise.resolve();
  let persistedSnapshot = null;

  function saveAppData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('ts1_data_updated'));
    const snapshot = JSON.parse(JSON.stringify(data));
    const changedKeys = Object.keys(snapshot).filter(key =>
      !persistedSnapshot || JSON.stringify(snapshot[key]) !== JSON.stringify(persistedSnapshot[key])
    );
    saveQueue = saveQueue.then(async () => {
      const { data: current } = await TS1.sb.from('site_content').select('content').eq('id', 'main').maybeSingle();
      const merged = Object.assign({}, current && current.content || {});
      changedKeys.forEach(key => { merged[key] = snapshot[key]; });
      const { data: authData } = await TS1.sb.auth.getUser();
      const { error } = await TS1.sb.from('site_content').update({
        content: merged, updated_at: new Date().toISOString(),
        updated_by: authData.user ? authData.user.id : null
      }).eq('id', 'main');
      if (error) throw error;
      persistedSnapshot = JSON.parse(JSON.stringify(data));
      toast('Rubrique enregistrée dans la base centrale.', 'ok');
    }).catch(error => {
      toast('Échec de synchronisation Supabase : ' + error.message, 'err');
      console.error('TS1 site content sync:', error);
    });
    return saveQueue;
  }

  async function adminView({ profile, user }) {
    TS1.idleLogout(30);
    const ceoCheck = await TS1.sb.rpc('is_ceo');
    const isCEO = !ceoCheck.error && ceoCheck.data === true;
    const isChamberOperator = !!(profile && profile.active && profile.admin_chamber_access &&
      ['secretaire','vice_president'].includes(profile.role));
    let appData = getAppData();
    const { data: remote, error: remoteError } = await TS1.sb
      .from('site_content').select('content').eq('id', 'main').maybeSingle();
    if (remoteError) {
      toast('Lecture du contenu central impossible : ' + remoteError.message, 'err');
    } else if (remote && remote.content && Object.keys(remote.content).length) {
      appData = Object.assign(getAppData(), remote.content);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    }
    persistedSnapshot = JSON.parse(JSON.stringify(appData));

    const allTabs = [
      { id: 'dashboard', label: 'Tableau de bord', group: 'Pilotage' },
      { id: 'projects', label: 'Projets & progression', group: 'Pilotage' },
      { id: 'performance', label: 'Suivi de l’équipe', group: 'Pilotage' },
      { id: 'externalRelations', label: 'Relations externes', group: 'Pilotage' },
      { id: 'agenda', label: 'Agenda & réunions', group: 'Pilotage' },
      { id: 'team', label: 'Équipe & rôles', group: 'Pilotage' },
      { id: 'adminApprovals', label: 'Approbations du PDG', group: 'Pilotage' },
      { id: 'myAdminRequests', label: 'Mes demandes', group: 'Pilotage' },
      { id: 'employeeRegistry', label: 'Registre Excel du personnel', group: 'Ressources' },
      { id: 'memberRecords', label: 'Dossiers du personnel', group: 'Ressources' },
      { id: 'siteSettings', label: 'Accueil & identité', group: 'Site officiel' },
      { id: 'expertises', label: 'Domaines d’expertise', group: 'Site officiel' },
      { id: 'events', label: 'Événements à la une', group: 'Site officiel' },
      { id: 'news', label: 'Actualités & informations', group: 'Site officiel' },
      { id: 'live', label: 'Direct Academy', group: 'Academy' },
      { id: 'videos', label: 'Replays & formations', group: 'Academy' },
      { id: 'manual', label: 'Manuel interne', group: 'Ressources' },
      { id: 'links', label: 'Liens internes', group: 'Ressources' }
    ];

    const isSecretary = profile && profile.role === 'secretaire';
    const isVicePresident = profile && profile.role === 'vice_president';
    const isOperationalChamber = (isSecretary || isVicePresident) && isChamberOperator;
    const legacyTabs = [];
    if (isSecretary && profile.admin_access === true) legacyTabs.push('events');
    if (isSecretary && profile.employee_registry_access === true) legacyTabs.push('employeeRegistry');
    const tabs = isOperationalChamber
      ? allTabs.filter(t => t.id !== 'adminApprovals')
      : (isSecretary ? allTabs.filter(t => legacyTabs.includes(t.id)) : allTabs.filter(t => (t.id !== 'adminApprovals' || isCEO) && t.id !== 'myAdminRequests'));
    if (isCEO && !tabs.some(t => t.id === 'adminApprovals')) tabs.push(allTabs.find(t => t.id === 'adminApprovals'));
    let currentTab = isOperationalChamber ? 'dashboard' : (isSecretary ? (legacyTabs[0] || 'events') : 'dashboard');

    const navBtns = tabs.map(t => {
      const btn = el('button', { type: 'button', class: 'nav-btn', onclick: () => switchTab(t.id) }, el('i', { class: 'fa-solid ' + ({myAdminRequests:'fa-inbox',adminApprovals:'fa-clipboard-check',siteSettings:'fa-globe',live:'fa-tower-broadcast',videos:'fa-circle-play',expertises:'fa-layer-group',events:'fa-star',news:'fa-newspaper',projects:'fa-diagram-project',performance:'fa-chart-line',externalRelations:'fa-handshake',agenda:'fa-calendar-days',team:'fa-people-group',memberRecords:'fa-folder-open',employeeRegistry:'fa-file-excel',manual:'fa-book-open',links:'fa-link',dashboard:'fa-gauge-high'}[t.id] || 'fa-circle') }), el('span', { text: t.label }));
      if (t.id === currentTab) btn.classList.add('active');
      btn.dataset.id = t.id;
      return btn;
    });

    const sidebar = el('aside', { class: 'side' },
      el('div', { class: 'brand' },
        el('div', { class: 'brand-badge' }, el('img', { src: 'logo-officiel.jpg', alt: 'TECH-STONE ONE' })),
        el('div', { class: 'brand-name', text: 'TS1 · Contrôle Total' })
      ),
      ...['Pilotage', 'Site officiel', 'Academy', 'Ressources'].map(group =>
        el('section', { class: 'nav-group' },
          el('div', { class: 'nav-title', text: group === 'Pilotage' ? 'Centre de pilotage' : group }),
          el('nav', { class: 'side-nav' }, navBtns.filter((btn, index) => tabs[index].group === group))
        )
      ),
      el('div', { class: 'side-foot' },
        el('div', { class: 'nav-title', text: 'Session' }),
        el('div', { class: 'who', text: user.email }),
        el('a', { class: 'nav-btn', href: 'index.html', target: '_blank' }, el('i', { class: 'fa-solid fa-arrow-up-right-from-square' }), el('span', { text: 'Voir le site public' })),
        el('button', { type: 'button', class: 'nav-btn', onclick: () => TS1.signOut() }, el('i', { class: 'fa-solid fa-right-from-bracket' }), el('span', { text: 'Se déconnecter' }))
      )
    );

    const hamburgerBtn = el('button', { type: 'button', class: 'hamburger-btn', 'aria-label': 'Menu' },
      el('i', { class: 'fa-solid fa-bars' })
    );

    hamburgerBtn.onclick = () => { sidebar.classList.toggle('open'); hamburgerBtn.setAttribute('aria-expanded', sidebar.classList.contains('open') ? 'true' : 'false'); };

    navBtns.forEach(btn => {
      const originalOnClick = btn.onclick;
      btn.onclick = () => {
        originalOnClick();
        sidebar.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      };
    });

    const mainContent = el('main', { class: 'content' });
    const topbar = el('header', { class: 'admin-topbar' },
      el('div', { class: 'admin-topbar-copy' },
        el('h1', { text: 'Centre de Contrôle — Administration' }),
        el('p', { text: 'Gestion globale de TECH-STONE ONE · Site, équipe, projets et contenus' })
      ),
      el('div', { class: 'admin-user' }, el('i', { class: 'fa-solid fa-user-shield' }), el('span', { text: user.email }))
    );
    mainContent.append(topbar);
    const layout = el('div', { class: 'shell' }, hamburgerBtn, sidebar, mainContent);

    app.replaceChildren(layout);

    function switchTab(id) {
      currentTab = id;
      navBtns.forEach(b => b.classList.toggle('active', b.dataset.id === id));
      sidebar.classList.remove('open');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      loadTabData(id);
      mainContent.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function loadTabData(id) {
      appData = getAppData();

      // TABLEAU DE BORD — synthèse des données déjà disponibles
      if (id === 'myAdminRequests') {
        if (!isChamberOperator) { mainContent.replaceChildren(topbar, el('p', { class: 'msg err', text: 'Accès réservé aux membres autorisés de la chambre opérationnelle.' })); return; }
        const toolbar = el('div', { class: 'toolbar' },
          el('div', {}, el('h2', { text: 'Suivi de mes demandes' }),
            el('p', { class: 'dim', text: 'Consultez les décisions du PDG concernant vos demandes de suppression.' })),
          el('button', { type: 'button', class: 'btn primary sm', text: 'Actualiser', onclick: () => loadTabData('myAdminRequests') }));
        const host = el('section', { class: 'overview-panel' }, el('p', { class: 'dim', text: 'Chargement de vos demandes…' }));
        mainContent.replaceChildren(toolbar, host);
        const auth = await TS1.sb.auth.getUser();
        if (auth.error || !auth.data.user) { host.replaceChildren(el('p', { class: 'msg err', text: 'Session introuvable. Reconnectez-vous.' })); return; }
        const result = await TS1.sb.from('admin_action_requests').select('*')
          .eq('requested_by', auth.data.user.id).order('requested_at', { ascending: false }).limit(100);
        if (result.error) { host.replaceChildren(el('p', { class: 'msg err', text: 'Chargement impossible : ' + result.error.message })); return; }
        const cards = (result.data || []).map(req => {
          const status = req.status === 'pending' ? 'En attente du PDG' : req.status === 'approved' ? 'Approuvée — suppression effectuée' : 'Refusée — élément conservé';
          const card = el('article', { class: 'overview-project' },
            el('div', { class: 'overview-project-top' },
              el('strong', { text: req.item_label }),
              el('span', { class: 'project-status', text: status })),
            el('p', { class: 'dim', text: 'Rubrique : ' + req.section_key }),
            el('p', { text: 'Votre motif : ' + req.reason }),
            el('small', { class: 'dim', text: 'Envoyée le ' + new Date(req.requested_at).toLocaleString('fr-FR') }));
          if (req.reviewed_at) card.append(el('small', { class: 'dim', text: 'Décision du ' + new Date(req.reviewed_at).toLocaleString('fr-FR') }));
          if (req.review_note) card.append(el('p', { class: 'dim', text: 'Note du PDG : ' + req.review_note }));
          return card;
        });
        host.replaceChildren(...(cards.length ? cards : [el('p', { class: 'empty-state', text: 'Vous n’avez encore envoyé aucune demande.' })]));
      } else if (id === 'adminApprovals') {
        if (!isCEO) { mainContent.replaceChildren(topbar, el('p', { class: 'msg err', text: 'Accès réservé au PDG.' })); return; }
        const toolbar = el('div', { class: 'toolbar' },
          el('div', {}, el('h2', { text: 'Demandes à approuver' }),
            el('p', { class: 'dim', text: 'Les demandes de suppression envoyées depuis la chambre opérationnelle sont examinées ici.' })),
          el('button', { type: 'button', class: 'btn primary sm', text: 'Actualiser', onclick: () => loadTabData('adminApprovals') }));
        const host = el('section', { class: 'overview-panel' }, el('p', { class: 'dim', text: 'Chargement des demandes…' }));
        mainContent.replaceChildren(toolbar, host);
        const result = await TS1.sb.from('admin_action_requests').select('*').order('requested_at', { ascending: false }).limit(100);
        if (result.error) { host.replaceChildren(el('p', { class: 'msg err', text: 'Chargement impossible : ' + result.error.message })); return; }
        const profiles = await TS1.sb.from('profiles').select('id,full_name,email');
        const names = new Map((profiles.data || []).map(p => [p.id, p.full_name || p.email || p.id]));
        const cards = (result.data || []).map(req => {
          const card = el('article', { class: 'overview-project' },
            el('div', { class: 'overview-project-top' },
              el('strong', { text: req.item_label }),
              el('span', { class: 'project-status', text: req.status === 'pending' ? 'En attente' : req.status === 'approved' ? 'Approuvée' : 'Refusée' })),
            el('p', { class: 'dim', text: 'Rubrique : ' + req.section_key + ' · Demandée par : ' + (names.get(req.requested_by) || 'Compte inconnu') }),
            el('p', { text: 'Motif : ' + req.reason }),
            el('small', { class: 'dim', text: new Date(req.requested_at).toLocaleString('fr-FR') }));
          if (req.status === 'pending') {
            const actions = el('div', { class: 'actions' });
            actions.append(
              el('button', { type: 'button', class: 'btn primary sm', text: 'Approuver et supprimer', onclick: async () => {
                if (!window.confirm('Confirmer la suppression définitive de « ' + req.item_label + ' » ?')) return;
                const done = await TS1.sb.rpc('review_admin_action_request', { p_request_id: req.id, p_approve: true, p_note: null });
                if (done.error) { toast('Validation impossible : ' + done.error.message, 'err'); return; }
                toast('Demande approuvée : suppression exécutée.', 'ok'); loadTabData('adminApprovals');
              }}),
              el('button', { type: 'button', class: 'btn danger sm', text: 'Refuser', onclick: async () => {
                const note = window.prompt('Motif du refus (obligatoire)');
                if (!String(note || '').trim()) return;
                const done = await TS1.sb.rpc('review_admin_action_request', { p_request_id: req.id, p_approve: false, p_note: note.trim() });
                if (done.error) { toast('Refus impossible : ' + done.error.message, 'err'); return; }
                toast('Demande refusée.', 'ok'); loadTabData('adminApprovals');
              }})
            );
            card.append(actions);
          } else if (req.review_note) card.append(el('p', { class: 'dim', text: 'Note du PDG : ' + req.review_note }));
          return card;
        });
        host.replaceChildren(...(cards.length ? cards : [el('p', { class: 'empty-state', text: 'Aucune demande enregistrée.' })]));
      } else if (id === 'dashboard') {
        const projects = Array.isArray(appData.projects) ? appData.projects : [];
        const members = (appData.team || []).filter(m => m.active !== false);
        const agenda = appData.agenda || [];
        const metric = (icon, label, value, note) => el('article', { class: 'metric-card' }, el('div', { class: 'metric-icon' }, el('i', { class: 'fa-solid ' + icon })), el('span', { text: label }), el('strong', { text: String(value) }), el('small', { text: note }));
        const progressDisplays = [];
        const projectRows = projects.slice(0, 5).map(p => {
          const progress = Math.max(0, Math.min(100, Number(p.progress || 0)));
          const bar = el('span', { style: 'width:' + progress + '%' });
          const percent = el('b', { text: progress + '%' });
          progressDisplays.push({ id: String(p.id), bar, percent, fallback: progress });
          return el('article', { class: 'overview-project' }, el('div', { class: 'overview-project-top' }, el('strong', { text: p.title || 'Projet sans titre' }), el('span', { class: 'project-status', text: p.status === 'completed' ? 'Terminé' : p.status === 'blocked' ? 'Bloqué' : p.status === 'in_progress' ? 'En cours' : 'À planifier' })), el('div', { class: 'progress-track' }, bar), el('div', { class: 'overview-project-foot' }, el('span', { text: p.owner || 'Responsable à désigner' }), percent));
        });
        if (progressDisplays.length) TS1.sb.from('project_tasks').select('project_key,status').in('project_key', progressDisplays.map(x => x.id)).then(({ data, error }) => {
          if (error || !data) return;
          progressDisplays.forEach(display => {
            const tasks = data.filter(task => task.project_key === display.id);
            if (!tasks.length) return;
            const value = Math.round(tasks.filter(task => task.status === 'done').length / tasks.length * 100);
            display.bar.style.width = value + '%';
            display.percent.textContent = value + '% · ' + tasks.filter(task => task.status === 'done').length + '/' + tasks.length + ' tâches';
          });
        });
        const view = el('section', { class: 'overview-page' },
          el('div', { class: 'overview-welcome' }, el('div', {}, el('span', { class: 'eyebrow', text: 'ESPACE DE DIRECTION' }), el('h2', { text: 'Bienvenue dans votre centre de pilotage' }), el('p', { text: 'Une vue synthétique des activités et des outils de TECH-STONE ONE.' })), el('a', { class: 'btn primary', href: 'index.html', target: '_blank' }, el('i', { class: 'fa-solid fa-arrow-up-right-from-square' }), el('span', { text: 'Voir le site officiel' }))),
          el('div', { class: 'metrics-grid' }, metric('fa-diagram-project', 'Projets enregistrés', projects.length, 'Fiches projets'), metric('fa-users', 'Membres actifs', members.length, 'Profils actifs'), metric('fa-calendar-check', 'Éléments agenda', agenda.length, 'Réunions et rendez-vous'), metric('fa-layer-group', 'Expertises', (appData.expertises || []).length, 'Domaines du site')),
          el('div', { class: 'overview-grid' },
            el('section', { class: 'overview-panel' }, el('div', { class: 'overview-heading' }, el('div', {}, el('h3', { text: 'Projets et progression' }), el('p', { text: 'Avancement renseigné dans chaque fiche projet' })), el('button', { type: 'button', class: 'btn ghost sm', text: 'Gérer les projets', onclick: () => switchTab('projects') })), ...(projectRows.length ? projectRows : [el('p', { class: 'empty-state', text: 'Aucun projet enregistré.' })])),
            el('section', { class: 'overview-panel' }, el('div', { class: 'overview-heading' }, el('div', {}, el('h3', { text: 'Accès rapides' }), el('p', { text: 'Raccourcis de gestion' }))), ...[['fa-pen-to-square','Modifier le site','siteSettings'],['fa-people-group','Gérer les membres','team'],['fa-calendar-days','Agenda et réunions','agenda'],['fa-newspaper','Publier une actualité','news']].map(x => el('button', { type: 'button', class: 'quick-action', onclick: () => switchTab(x[2]) }, el('i', { class: 'fa-solid ' + x[0] }), el('span', { text: x[1] }), el('i', { class: 'fa-solid fa-chevron-right' }))))),
          el('p', { class: 'overview-note', text: 'Le suivi collaboratif automatique sera connecté lorsque l’espace de travail des membres, les tâches et les livrables seront disponibles.' })
        );
        mainContent.replaceChildren(topbar, view);
      } else if (id === 'performance') {
        const projects = Array.isArray(appData.projects) ? appData.projects : [];
        const projectNames = new Map(projects.map(p => [String(p.id), p.title || 'Projet sans titre']));
        const metric = (label, value, note) => el('article', { class: 'metric-card' },
          el('div', { class: 'metric-icon' }, el('i', { class: 'fa-solid fa-chart-simple' })),
          el('span', { text: label }), el('strong', { text: String(value) }), el('small', { text: note }));
        const view = el('section', { class: 'overview-page' },
          el('div', { class: 'overview-welcome' },
            el('div', {}, el('span', { class: 'eyebrow', text: 'INDICATEURS FACTUELS' }),
              el('h2', { text: 'Suivi des activités de l’équipe' }),
              el('p', { text: 'État des tâches, échéances et livrables à partir des espaces projets. Ces indicateurs décrivent le travail enregistré, sans noter les personnes.' })),
            el('button', { type: 'button', class: 'btn primary', text: 'Actualiser', onclick: () => loadTabData('performance') })),
          el('div', { class: 'metrics-grid', id: 'teamMetrics' },
            metric('Tâches', '—', 'Chargement…'), metric('Terminées', '—', 'Chargement…'),
            metric('En cours', '—', 'Chargement…'), metric('En retard', '—', 'Chargement…')),
          el('div', { class: 'overview-grid' },
            el('section', { class: 'overview-panel' }, el('div', { class: 'overview-heading' },
              el('div', {}, el('h3', { text: 'État par projet' }), el('p', { text: 'Tâches enregistrées et tâches bloquées' }))),
              el('div', { id: 'teamProjectStats' }, el('p', { class: 'empty-state', text: 'Chargement des projets…' }))),
            el('section', { class: 'overview-panel' }, el('div', { class: 'overview-heading' },
              el('div', {}, el('h3', { text: 'Répartition des tâches' }), el('p', { text: 'Par identifiant de membre assigné' }))),
              el('div', { id: 'teamMemberStats' }, el('p', { class: 'empty-state', text: 'Chargement des tâches…' })))),
          el('section', { class: 'overview-panel' },
            el('div', { class: 'overview-heading' }, el('div', {}, el('h3', { text: 'Livrables récents' }), el('p', { text: 'Fichiers déposés dans les espaces projets' }))),
            el('div', { id: 'teamRecentFiles' }, el('p', { class: 'empty-state', text: 'Chargement des livrables…' }))),
          el('p', { class: 'overview-note', text: 'Les tâches sans date limite ne sont pas comptées comme en retard. Les membres sont identifiés par un identifiant abrégé lorsque leur nom ne peut pas être relié de façon fiable.' })
        );
        mainContent.replaceChildren(topbar, view);
        (async () => {
          const [tasksResult, filesResult] = await Promise.all([
            TS1.sb.from('project_tasks').select('id,project_key,title,assigned_to,status,due_date,updated_at'),
            TS1.sb.from('project_files').select('id,project_key,file_name,user_id,created_at').order('created_at', { ascending: false }).limit(12)
          ]);
          const metrics = view.querySelector('#teamMetrics');
          const projectStats = view.querySelector('#teamProjectStats');
          const memberStats = view.querySelector('#teamMemberStats');
          const recentFiles = view.querySelector('#teamRecentFiles');
          if (tasksResult.error) {
            metrics.replaceChildren(el('p', { class: 'msg err', text: 'Lecture des tâches impossible : ' + tasksResult.error.message }));
            projectStats.replaceChildren(); memberStats.replaceChildren(); recentFiles.replaceChildren();
            return;
          }
          const tasks = tasksResult.data || [];
          const today = new Date(); today.setHours(0,0,0,0);
          const overdue = tasks.filter(t => t.status !== 'done' && t.due_date && new Date(t.due_date + 'T00:00:00') < today).length;
          const done = tasks.filter(t => t.status === 'done').length;
          const inProgress = tasks.filter(t => t.status === 'in_progress').length;
          metrics.replaceChildren(
            metric('Tâches enregistrées', tasks.length, 'Tous les projets accessibles à la direction'),
            metric('Terminées', done, tasks.length ? Math.round(done / tasks.length * 100) + ' % des tâches' : 'Aucune tâche'),
            metric('En cours', inProgress, 'Statut déclaré'),
            metric('En retard', overdue, 'Échéance dépassée, hors tâches terminées'));
          const grouped = projects.map(p => {
            const own = tasks.filter(t => t.project_key === String(p.id));
            return { title: p.title || 'Projet sans titre', total: own.length,
              done: own.filter(t => t.status === 'done').length,
              blocked: own.filter(t => t.status === 'blocked').length,
              overdue: own.filter(t => t.status !== 'done' && t.due_date && new Date(t.due_date + 'T00:00:00') < today).length };
          });
          projectStats.replaceChildren(...(grouped.length ? grouped.map(p => el('article', { class: 'overview-project' },
            el('div', { class: 'overview-project-top' }, el('strong', { text: p.title }),
              el('span', { class: 'project-status', text: p.total ? p.done + '/' + p.total + ' terminées' : 'Aucune tâche' })),
            el('div', { class: 'overview-project-foot' }, el('span', { text: p.blocked + ' bloquée(s) · ' + p.overdue + ' en retard' }))))
            : [el('p', { class: 'empty-state', text: 'Aucun projet enregistré.' })]));
          const byMember = new Map();
          tasks.filter(t => t.assigned_to).forEach(t => {
            const key = t.assigned_to;
            const row = byMember.get(key) || { total: 0, done: 0, blocked: 0 };
            row.total++; if (t.status === 'done') row.done++; if (t.status === 'blocked') row.blocked++;
            byMember.set(key, row);
          });
          memberStats.replaceChildren(...(byMember.size ? Array.from(byMember.entries()).map(([id, data]) =>
            el('article', { class: 'overview-project' },
              el('div', { class: 'overview-project-top' }, el('strong', { text: 'Membre · ' + id.slice(0, 8) }),
                el('span', { class: 'project-status', text: data.done + '/' + data.total + ' terminées' })),
              el('div', { class: 'overview-project-foot' }, el('span', { text: data.blocked + ' tâche(s) bloquée(s)' }))))
            : [el('p', { class: 'empty-state', text: 'Aucune tâche assignée à un membre.' })]));
          const files = filesResult.data || [];
          recentFiles.replaceChildren(...(files.length ? files.map(file =>
            el('article', { class: 'overview-project' },
              el('div', { class: 'overview-project-top' }, el('strong', { text: file.file_name || 'Livrable' }),
                el('span', { class: 'project-status', text: projectNames.get(file.project_key) || 'Projet' })),
              el('div', { class: 'overview-project-foot' }, el('span', { text: 'Déposé le ' + new Date(file.created_at).toLocaleString('fr-FR') }))))
            : [el('p', { class: 'empty-state', text: 'Aucun livrable récent.' })]));
          if (filesResult.error) recentFiles.replaceChildren(el('p', { class: 'msg err', text: 'Lecture des livrables impossible : ' + filesResult.error.message }));
        })();

      } else if (id === 'externalRelations') {
        const sb=TS1.sb;
        const [pr,mr]=await Promise.all([
          sb.from('profiles').select('id,full_name,email').eq('active',true).eq('role','membre').order('full_name'),
          sb.from('external_missions').select('id,title,status,created_at,assigned_to,external_collaborators(name,organization,country)').order('created_at',{ascending:false})
        ]);
        if(pr.error||mr.error){mainContent.replaceChildren(el('h2',{text:'Relations & collaborations externes'}),el('p',{class:'msg err',text:'Chargement impossible : '+(pr.error||mr.error).message}));return;}
        const profiles=pr.data||[],missions=mr.data||[];
        const memberName=id=>{const p=profiles.find(x=>x.id===id);return p?(p.full_name||p.email):'Membre';};
        const partnerName=m=>[m.name,m.organization,m.country].filter(Boolean).join(' · ');
        const contact=el('input',{type:'text',required:true,placeholder:'Nom du contact externe'});
        const org=el('input',{type:'text',placeholder:'Entreprise / organisation'});
        const email=el('input',{type:'email',placeholder:'Adresse e-mail'});
        const country=el('input',{type:'text',placeholder:'Pays'});
        const channel=el('select',{},el('option',{value:'email',text:'E-mail'}),el('option',{value:'phone',text:'Téléphone'}),el('option',{value:'whatsapp',text:'WhatsApp'}),el('option',{value:'other',text:'Autre'}));
        const contactDetails=el('input',{type:'text',placeholder:'Coordonnée ou référence'});
        const title=el('input',{type:'text',required:true,placeholder:'Titre de la mission'});
        const assignee=el('select',{required:true},el('option',{value:'',text:'Choisir le membre autorisé'}),...profiles.map(p=>el('option',{value:p.id,text:(p.full_name||p.email)+' · '+p.email})));
        const objective=el('textarea',{rows:2,required:true,placeholder:'Résultat attendu'});
        const instructions=el('textarea',{rows:4,required:true,placeholder:'Quoi faire, quoi dire et étapes à suivre'});
        const questions=el('textarea',{rows:2,placeholder:'Questions à poser'});
        const requirements=el('textarea',{rows:2,placeholder:'Besoins et exigences à clarifier'});
        const prohibited=el('textarea',{rows:2,placeholder:'Engagements à ne pas prendre'});
        const limits=el('textarea',{rows:2,placeholder:'Périmètre et limites'});
        const form=el('form',{class:'stack panel external-mission-form'},
          el('h3',{text:'Créer une mission et désigner un interlocuteur'}),
          el('p',{class:'dim',text:'Le membre doit accepter explicitement les consignes avant sa prise en charge.'}),
          TS1.field('Nom du collaborateur externe',contact),TS1.field('Organisation',org),TS1.field('E-mail',email),TS1.field('Pays',country),
          TS1.field('Canal de contact',channel),TS1.field('Coordonnée / référence',contactDetails),
          TS1.field('Titre de la mission',title),TS1.field('Membre désigné',assignee),TS1.field('Objectif',objective),
          TS1.field('Instructions détaillées',instructions),TS1.field('Questions à poser',questions),
          TS1.field('Éléments à clarifier',requirements),TS1.field('Engagements interdits',prohibited),
          TS1.field('Périmètre et limites',limits),
          el('button',{type:'submit',class:'btn primary',text:'Envoyer la mission au membre'}));
        form.onsubmit=async e=>{
          e.preventDefault();
          if(!assignee.value){toast('Désignez un membre autorisé.','err');return;}
          const b=form.querySelector('button[type="submit"]');b.disabled=true;
          const c=await sb.from('external_collaborators').insert({name:contact.value.trim(),organization:org.value.trim()||null,email:email.value.trim()||null,country:country.value.trim()||null,contact_channel:channel.value,contact_details:contactDetails.value.trim()||null}).select('id').single();
          if(c.error){b.disabled=false;toast('Contact non enregistré : '+c.error.message,'err');return;}
          const created=await sb.from('external_missions').insert({collaborator_id:c.data.id,assigned_to:assignee.value,assigned_by:user.id,title:title.value.trim(),objective:objective.value.trim(),instructions:instructions.value.trim(),questions:questions.value.trim()||null,requirements:requirements.value.trim()||null,prohibited_commitments:prohibited.value.trim()||null,scope_limits:limits.value.trim()||null}).select('id').single();
          b.disabled=false;
          if(created.error){toast('Contact enregistré, mission non créée : '+created.error.message,'err');return;}
          toast('Mission envoyée au membre désigné.','ok');loadTabData('externalRelations');
        };
        const rows=missions.map(m=>{
          const p=m.external_collaborators||{};
          const status={pending_acceptance:'En attente',accepted:'Acceptée',closed:'Clôturée',revoked:'Révoquée'}[m.status]||m.status;
          const actions=el('div',{class:'actions'});
          if(m.status==='accepted')actions.append(el('button',{type:'button',class:'btn ghost sm',text:'Clôturer',onclick:async()=>{
            const r=await sb.from('external_missions').update({status:'closed',closed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',m.id);
            if(r.error){toast('Clôture impossible : '+r.error.message,'err');return;}loadTabData('externalRelations');
          }}));
          if(m.status==='pending_acceptance'||m.status==='accepted')actions.append(el('button',{type:'button',class:'btn danger sm',text:'Révoquer',onclick:async()=>{
            if(!window.confirm('Retirer cette autorisation ?'))return;
            const r=await sb.from('external_missions').update({status:'revoked',revoked_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',m.id);
            if(r.error){toast('Révocation impossible : '+r.error.message,'err');return;}loadTabData('externalRelations');
          }}));
          return el('tr',{},el('td',{text:m.title}),el('td',{text:partnerName(p)}),el('td',{text:memberName(m.assigned_to)}),el('td',{text:status}),el('td',{text:new Date(m.created_at).toLocaleDateString('fr-FR')}),el('td',{},actions));
        });
        const table=el('div',{class:'table-wrap'},el('table',{},
          el('thead',{},el('tr',{},...['Mission','Collaborateur','Membre désigné','Statut','Créée le','Actions'].map(t=>el('th',{text:t})))),
          el('tbody',{},rows.length?rows:el('tr',{},el('td',{colspan:'6',class:'empty',text:'Aucune mission externe créée.'})))));
        mainContent.replaceChildren(el('div',{class:'toolbar'},
          el('div',{},el('h2',{text:'Relations & collaborations externes'}),el('p',{class:'dim',text:'La direction désigne un seul interlocuteur, fixe les limites et contrôle la mission.'})),
          el('span',{class:'project-status',text:missions.length+' mission(s)'})),form,table,
          el('p',{class:'overview-note',text:'Aucun chat privé entre membres n’est créé. Le canal de conversation externe sera raccordé après validation du mode d’accès du collaborateur.'}));
      } else if (id === 'employeeRegistry') {
        const sb = TS1.sb;
        const ceoPermission = await sb.rpc('is_ceo');
        const isCEO = !ceoPermission.error && ceoPermission.data === true;
        const title = el('div', { class: 'toolbar' },
          el('div', {}, el('h2', { text: 'Registre général du personnel · Excel' }),
            el('p', { class: 'dim', text: isCEO ? 'Espace de direction : gestion complète et suppression directe par le PDG. Les demandes des collaborateurs autorisés sont examinées ci-dessous.' : 'Espace opérationnel : les dossiers peuvent être ajoutés ou modifiés. Toute suppression définitive doit être autorisée par le PDG.' })),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Ajouter un dossier', onclick: () => editRecord() }));
        const fileInput = el('input', { type: 'file', accept: '.xlsx,.xls' });
        const importBtn = el('button', { type: 'button', class: 'btn primary', text: 'Importer le classeur Excel' });
        const search = el('input', { type: 'search', placeholder: 'Rechercher par matricule ou nom…' });
        const status = el('p', { class: 'dim', text: 'Chargement du registre…' });
        const tbody = el('tbody');
        const requestPanel = el('section', { class: 'overview-panel' });
        let records = [];
        let requests = [];
        const refresh = async () => {
          const result = await sb.from('employee_registry').select('*').order('full_name');
          if (result.error) { status.className = 'msg err'; status.textContent = result.error.message; return; }
          records = result.data || [];
          if (isCEO) {
            const pending = await sb.from('employee_registry_deletion_requests').select('*').order('requested_at', { ascending: false });
            if (pending.error) { status.className = 'msg err'; status.textContent = pending.error.message; return; }
            requests = pending.data || [];
          }
          status.className = 'dim';
          status.textContent = records.length + ' dossier(s) · Importation manuelle uniquement';
          renderRows(); renderRequests();
        };
        const renderRows = () => {
          const term = search.value.trim().toLocaleLowerCase('fr');
          const found = records.filter(r => (r.matricule + ' ' + r.full_name).toLocaleLowerCase('fr').includes(term));
          tbody.replaceChildren(...(found.length ? found.map(r => el('tr', {},
            el('td', { text: r.matricule }), el('td', { text: r.full_name }),
            el('td', { text: new Date(r.updated_at).toLocaleDateString('fr-FR') }),
            el('td', { text: r.source_filename || 'Saisie manuelle' }),
            el('td', { class: 'actions' },
              el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => editRecord(r) }),
              el('button', { type: 'button', class: 'btn danger sm', text: isCEO ? 'Supprimer définitivement' : 'Demander suppression', onclick: () => isCEO ? deleteRecordDirectly(r) : askDeletion(r) })
            )
          )) : [el('tr', {}, el('td', { colspan: '5', class: 'empty', text: 'Aucun dossier trouvé.' }))]));
        };
        const editRecord = (record) => {
          const matricule = el('input', { type: 'text', required: true, maxlength: 40, value: record ? record.matricule : '', disabled: !!record });
          const fullName = el('input', { type: 'text', required: true, maxlength: 180, value: record ? record.full_name : '' });
          const sections = el('textarea', { rows: 12, spellcheck: false }, JSON.stringify(record ? record.sections : {}, null, 2));
          const form = el('form', { class: 'stack' },
            TS1.field('Matricule unique', matricule), TS1.field('Nom complet', fullName),
            TS1.field('Contenu des 15 rubriques (JSON)', sections),
            el('p', { class: 'dim', text: 'Les modifications sont enregistrées dans le registre central. Ne saisissez aucun mot de passe ni renseignement bancaire.' }),
            el('button', { type: 'submit', class: 'btn primary', text: record ? 'Enregistrer les modifications' : 'Créer le dossier' }));
          const dlg = TS1.dialog(record ? 'Modifier le dossier' : 'Ajouter un dossier', form);
          form.onsubmit = async event => {
            event.preventDefault();
            let data;
            try { data = JSON.parse(sections.value || '{}'); if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error(); }
            catch (_) { toast('Le contenu JSON est invalide.', 'err'); return; }
            const auth = await sb.auth.getUser();
            const payload = { matricule: matricule.value.trim(), full_name: fullName.value.trim(), sections: data, source_filename: record ? record.source_filename : 'Saisie manuelle', imported_by: auth.data.user.id, updated_at: new Date().toISOString() };
            const saved = record ? await sb.from('employee_registry').update(payload).eq('id', record.id) : await sb.from('employee_registry').insert(payload);
            if (saved.error) { toast('Enregistrement impossible : ' + saved.error.message, 'err'); return; }
            toast('Dossier enregistré.', 'ok'); dlg.close(); refresh();
          };
        };
        const deleteRecordDirectly = async record => {
          if (!isCEO) { toast('Cette suppression directe est réservée au PDG.', 'err'); return; }
          const confirmed = window.confirm('Confirmer la suppression définitive du dossier ' + record.matricule + ' · ' + record.full_name + ' ? Cette action ne nécessite pas de demande d’approbation.');
          if (!confirmed) return;
          const removed = await sb.from('employee_registry').delete().eq('id', record.id);
          if (removed.error) { toast('Suppression impossible : ' + removed.error.message, 'err'); return; }
          toast('Dossier supprimé définitivement par le PDG.', 'ok');
          await refresh();
        };
        const askDeletion = record => {
          const reason = el('textarea', { required: true, minlength: 8, rows: 3, placeholder: 'Motif détaillé de la demande' });
          const form = el('form', { class: 'stack' }, el('p', { text: 'Le dossier ne sera pas supprimé maintenant. Le PDG doit examiner et valider la demande.' }),
            TS1.field('Motif obligatoire', reason), el('button', { type: 'submit', class: 'btn danger', text: 'Envoyer au PDG' }));
          const dlg = TS1.dialog('Demande de suppression · ' + record.matricule, form);
          form.onsubmit = async event => {
            event.preventDefault();
            const auth = await sb.auth.getUser();
            const sent = await sb.from('employee_registry_deletion_requests').insert({
              employee_id: record.id, matricule: record.matricule, employee_name: record.full_name,
              reason: reason.value.trim(), requested_by: auth.data.user.id
            });
            if (sent.error) { toast('Demande impossible : ' + sent.error.message, 'err'); return; }
            toast('Demande transmise. Le dossier reste intact.', 'ok'); dlg.close(); refresh();
          };
        };
        const renderRequests = () => {
          if (!isCEO) { requestPanel.replaceChildren(); return; }
          const cards = requests.map(req => el('article', { class: 'overview-project' },
            el('div', { class: 'overview-project-top' }, el('strong', { text: req.matricule + ' · ' + req.employee_name }),
              el('span', { class: 'project-status', text: req.status === 'pending' ? 'En attente' : req.status === 'approved' ? 'Approuvée' : 'Refusée' })),
            el('p', { class: 'dim', text: 'Motif : ' + req.reason }),
            req.status === 'pending' ? el('div', { class: 'actions' },
              el('button', { type: 'button', class: 'btn primary sm', text: 'Approuver et supprimer', onclick: () => decide(req, true) }),
              el('button', { type: 'button', class: 'btn danger sm', text: 'Refuser', onclick: () => decide(req, false) })) : null
          ));
          requestPanel.replaceChildren(el('h3', { text: 'Demandes de suppression à valider par le PDG' }),
            ...(cards.length ? cards : [el('p', { class: 'empty-state', text: 'Aucune demande.' })]));
        };
        const decide = async (req, approve) => {
          const note = window.prompt(approve ? 'Note de validation (facultative)' : 'Motif du refus');
          if (!approve && !String(note || '').trim()) return;
          const result = await sb.rpc('approve_employee_registry_deletion', { p_request_id: req.id, p_approve: approve, p_note: note || null });
          if (result.error) { toast('Décision impossible : ' + result.error.message, 'err'); return; }
          toast(approve ? 'Suppression définitive validée et journalisée.' : 'Demande refusée et journalisée.', 'ok');
          refresh();
        };
        importBtn.onclick = async () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) { toast('Choisissez un classeur Excel.', 'err'); return; }
          if (!window.XLSX) { toast('Le lecteur Excel ne s’est pas chargé. Rechargez la page.', 'err'); return; }
          importBtn.disabled = true;
          try {
            const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
            const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const excludedSheets = new Set(['LISEZ-MOI','FICHE_MODELE']);
            const dataSheets = workbook.SheetNames.filter(name => !excludedSheets.has(name));
            const sheetRows = {};
            dataSheets.forEach(name => {
              // Dans le classeur officiel, la ligne 3 contient les en-têtes.
              sheetRows[name] = XLSX.utils.sheet_to_json(workbook.Sheets[name], { range: 3, defval: '', raw: false });
            });
            const identitySheet = workbook.SheetNames.find(name => normalize(name) === 'identification');
            const generalSheet = workbook.SheetNames.find(name => normalize(name) === 'registregeneral');
            const valueFor = (row, names) => {
              const key = Object.keys(row).find(k => names.includes(normalize(k)));
              return key ? String(row[key] || '').trim() : '';
            };
            const toEmployees = (rows, source) => (rows || []).map((row, index) => ({
              matricule: valueFor(row, ['matricule','matriculeemploye','matriculepersonnel']),
              full_name: valueFor(row, ['nomcomplet','fullname','nometprenom']) ||
                [valueFor(row, ['nom']), valueFor(row, ['postnom']), valueFor(row, ['prenom'])].filter(Boolean).join(' '),
              index, source, sections: {}
            })).filter(item => item.matricule && item.full_name);
            let employees = toEmployees(identitySheet ? sheetRows[identitySheet] : [], identitySheet);
            if (!employees.length && generalSheet) employees = toEmployees(sheetRows[generalSheet], generalSheet);
            if (!employees.length) {
              throw new Error('Aucun employé renseigné. Ajoutez au minimum le matricule, le nom et le prénom dans IDENTIFICATION (ou REGISTRE_GENERAL), à partir de la ligne 5, puis réessayez.');
            }
            dataSheets.forEach(name => (sheetRows[name] || []).forEach((row, index) => {
              const code = valueFor(row, ['matricule','matriculeemploye','matriculepersonnel']);
              const target = code
                ? employees.find(item => item.matricule === code)
                : ((sheetRows[name].length === employees.length) ? employees[index] : null);
              if (target) {
                if (!target.sections[name]) target.sections[name] = [];
                target.sections[name].push(row);
              }
            }));
            const auth = await sb.auth.getUser();
            for (const item of employees) {
              const result = await sb.from('employee_registry').upsert({
                matricule: item.matricule, full_name: item.full_name, sections: item.sections,
                source_filename: file.name, imported_by: auth.data.user.id, updated_at: new Date().toISOString()
              }, { onConflict: 'matricule' });
              if (result.error) throw new Error(item.matricule + ' : ' + result.error.message);
            }
            toast(employees.length + ' dossier(s) importé(s) ou actualisé(s).', 'ok'); fileInput.value = ''; refresh();
          } catch (error) { toast('Import Excel interrompu : ' + error.message, 'err'); }
          finally { importBtn.disabled = false; }
        };
        search.addEventListener('input', renderRows);
        const importPanel = el('section', { class: 'overview-panel' },
          el('h3', { text: 'Importer le classeur officiel' }),
          el('p', { class: 'dim', text: 'Formats .xlsx et .xls. L’association des rubriques se fait par matricule ; sans matricule, l’alignement des lignes est utilisé uniquement si les feuilles ont le même nombre de lignes.' }),
          TS1.field('Classeur Excel', fileInput), importBtn, status);
        const table = el('div', { class: 'table-wrap' }, el('table', {},
          el('thead', {}, el('tr', {}, ...['Matricule','Nom complet','Modifié le','Source','Actions'].map(label => el('th', { text: label })))),
          tbody));
        mainContent.replaceChildren(title, importPanel,
          el('section', { class: 'overview-panel' }, el('h3', { text: 'Dossiers enregistrés' }), TS1.field('Recherche', search), table),
          requestPanel,
          el('p', { class: 'overview-note', text: 'Le classeur reste hors ligne. Le secrétaire autorisé peut ajouter, modifier et importer. Toute suppression définitive nécessite un motif et la validation du PDG.' }));
        refresh();
    } else if (id === 'memberRecords') {
        const members = (appData.team || []).filter(m => m.active !== false);
        const exportCsv = () => {
          const columns = ['Nom complet','Fonction','Pôle','E-mail professionnel','Statut'];
          const rows = members.map(m => [m.full_name || '', m.role || '', m.pole || '', m.email || '', m.active === false ? 'Inactif' : 'Actif']);
          const quote = value => '"' + String(value).replace(/"/g, '""') + '"';
          const csv = '\\uFEFF' + [columns, ...rows].map(row => row.map(quote).join(';')).join('\\r\\n');
          const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
          const link = el('a', { href: url, download: 'registre_personnel_tech_stone_one.csv' });
          document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
          toast('Registre Excel-compatible exporté. Les données privées et pièces jointes sont exclues.', 'ok');
        };
        const toolbar = el('div', { class: 'toolbar' },
          el('div', {}, el('h2', { text: 'Dossiers administratifs du personnel' }),
            el('p', { class: 'dim', text: 'Registre confidentiel des informations et documents de chaque membre.' })),
          el('div', { class: 'actions' },
            el('button', { type: 'button', class: 'btn primary', text: 'Exporter Excel', onclick: exportCsv }),
            el('span', { class: 'project-status', text: members.length + ' membre(s) actif(s)' })));
        const search = el('input', { type: 'search', placeholder: 'Rechercher un membre…', 'aria-label': 'Rechercher un membre' });
        const body = el('tbody');
        const table = el('div', { class: 'table-wrap member-record-table' }, el('table', {},
          el('thead', {}, el('tr', {}, ...['Membre','Fonction','Pôle','Dossier','Documents','Action'].map(label => el('th', { text: label })))),
          body));
        const renderRows = () => {
          const term = search.value.trim().toLocaleLowerCase('fr');
          const filtered = members.filter(m => [m.full_name,m.role,m.pole].join(' ').toLocaleLowerCase('fr').includes(term));
          body.replaceChildren(...(filtered.length ? filtered.map(m => el('tr', {},
            el('td', { 'data-label': 'Membre', text: m.full_name || 'Sans nom' }),
            el('td', { 'data-label': 'Fonction', text: m.role || '—' }),
            el('td', { 'data-label': 'Pôle', text: m.pole || '—' }),
            el('td', { 'data-label': 'Dossier', text: 'Confidentiel' }),
            el('td', { 'data-label': 'Documents', text: 'Voir la fiche' }),
            el('td', { 'data-label': 'Action' }, el('button', { type: 'button', class: 'btn primary sm', text: 'Ouvrir le dossier', onclick: () => openMemberRecord(m) }))
          )) : [el('tr', {}, el('td', { colspan: '6', class: 'empty', text: 'Aucun membre correspondant.' }))]));
        };
        search.addEventListener('input', renderRows);
        renderRows();
        mainContent.replaceChildren(toolbar, el('section', { class: 'panel member-record-intro' },
          el('div', {}, el('h3', { text: 'Registre centralisé' }),
            el('p', { text: 'Chaque ligne correspond à un membre. Ouvrez son dossier pour compléter ses informations et classer ses pièces.' })),
          TS1.field('Filtrer les membres', search)), table,
          el('p', { class: 'overview-note', text: 'Accès réservé à la direction. Les fichiers sont stockés dans un espace privé et accessibles par liens temporaires sécurisés.' }));
      } else if (id === 'siteSettings') {
        const data = appData.siteSettings || {};
        const kickerIn = el('input', { type: 'text', value: data.kicker || '', maxlength: 160 });
        const titleIn = el('input', { type: 'text', value: data.title || '', maxlength: 180 });
        const descIn = el('textarea', { rows: 3, maxlength: 800 }, data.description || '');
        const fields = [
          ['expertiseTitle', 'Titre — Expertises'], ['expertiseIntro', 'Introduction — Expertises'],
          ['eventsTitle', 'Titre — Événements'], ['eventsIntro', 'Introduction — Événements'],
          ['newsTitle', 'Titre — Actualités internes'], ['teamTitle', 'Titre — Équipe'],
          ['teamIntro', 'Introduction — Équipe'], ['projectsTitle', 'Titre — Projets'],
          ['projectsIntro', 'Introduction — Projets'], ['agendaTitle', 'Titre — Agenda'],
          ['manualTitle', 'Titre — Manuel public'], ['contactTitle', 'Titre — Contact']
        ];
        const inputs = {};
        const form = el('form', { class: 'stack panel' },
          el('h2', { text: 'Accueil, titres et introductions du site' }),
          el('p', { class: 'dim', text: 'Modifiez les textes affichés sur les différentes pages publiques.' }),
          TS1.field('Texte de sur-titre', kickerIn), TS1.field('Titre principal', titleIn),
          TS1.field('Description principale', descIn),
          ...fields.map(([key, label]) => { inputs[key] = el('input', { type: 'text', value: data[key] || '', maxlength: 240 }); return TS1.field(label, inputs[key]); }),
          el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer et publier' })
        );
        form.onsubmit = e => {
          e.preventDefault();
          const next = { kicker: kickerIn.value.trim(), title: titleIn.value.trim(), description: descIn.value.trim() };
          fields.forEach(([key]) => { next[key] = inputs[key].value.trim(); });
          appData.siteSettings = next;
          saveAppData(appData);
        };
        mainContent.replaceChildren(form);
      }
      // 1. DIRECT ACADEMY
      else if (id === 'live') {
        const data = appData.live;
        const activeChk = el('input', { type: 'checkbox', checked: data.active });
        const titleIn = el('input', { type: 'text', value: data.title || '', maxlength: 150 });
        const descIn = el('textarea', { rows: 3, maxlength: 500 }, data.description || '');
        const urlIn = el('input', { type: 'url', value: data.url || '' });
        const msg = el('p', { class: 'msg' });

        const form = el('form', { class: 'stack panel' },
          el('h2', { text: 'Gestion du Flux en Direct (Academy)' }),
          el('p', { class: 'dim', text: 'Pilotez la session en direct affichée sur l\'espace académique.' }),
          el('label', { class: 'check' }, activeChk, el('span', { text: 'Activer le direct sur le site' })),
          TS1.field('Titre de la session', titleIn),
          TS1.field('Description', descIn),
          TS1.field('Lien de visioconférence (Meet, Zoom...)', urlIn),
          msg,
          el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer et synchroniser' })
        );

        form.onsubmit = e => {
          e.preventDefault();
          appData.live = { active: activeChk.checked, title: titleIn.value.trim(), description: descIn.value.trim(), url: urlIn.value.trim() };
          saveAppData(appData);
          toast('Direct mis à jour sur le site en temps réel !', 'ok');
        };
        mainContent.replaceChildren(form);
      }
      // 2. REPLAYS & FORMATIONS
      else if (id === 'videos') {
        const items = appData.videos;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Replays & Formations' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Publier une formation', onclick: () => openVideoModal() })
        );

        const rows = items.map(v => el('tr', {},
          el('td', { 'data-label': 'Titre', text: v.title }),
          el('td', { 'data-label': 'Tag', text: v.tag || '-' }),
          el('td', { 'data-label': 'Date', text: fmtDate(v.recorded_on) }),
          el('td', { 'data-label': 'Source Vidéo', text: v.video_url ? (v.video_url.startsWith('data:') ? 'Fichier importé' : 'Lien externe') : 'Aucune' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openVideoModal(v) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('videos', v.id, () => loadTabData('videos')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Tag' }), el('th', { text: 'Date' }), el('th', { text: 'Vidéo' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '5', class: 'empty', text: 'Aucune formation disponible.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 3. DOMAINES D'EXPERTISE
      else if (id === 'expertises') {
        const items = appData.expertises;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Domaines d\'Expertise' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Ajouter une expertise', onclick: () => openExpertiseModal() })
        );

        const rows = items.map(item => el('tr', {},
          el('td', { 'data-label': 'Titre', text: item.title }),
          el('td', { 'data-label': 'Description', text: item.description || '-' }),
          el('td', { 'data-label': 'Icône', text: item.icon || '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openExpertiseModal(item) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('expertises', item.id, () => loadTabData('expertises')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Description' }), el('th', { text: 'Icône' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '4', class: 'empty', text: 'Aucune expertise.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 4. ÉVÉNEMENTS À LA UNE
      else if (id === 'events') {
        const items = appData.events;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Événements à la Une' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Ajouter un événement', onclick: () => openEventModal() })
        );

        const rows = items.map(ev => el('tr', {},
          el('td', { 'data-label': 'Titre', text: ev.title }),
          el('td', { 'data-label': 'Badge', text: ev.badge || '-' }),
          el('td', { 'data-label': 'Description', text: ev.description || '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openEventModal(ev) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('events', ev.id, () => loadTabData('events')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Badge' }), el('th', { text: 'Description' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '4', class: 'empty', text: 'Aucun événement.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 5. ACTUALITÉS & INFOS
      else if (id === 'news') {
        const items = appData.news;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Actualités & Infos' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Publier une actualité', onclick: () => openNewsModal() })
        );

        const rows = items.map(n => el('tr', {},
          el('td', { 'data-label': 'Titre', text: n.title }),
          el('td', { 'data-label': 'Source', text: n.source || '-' }),
          el('td', { 'data-label': 'Description', text: n.description || '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openNewsModal(n) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('news', n.id, () => loadTabData('news')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Source' }), el('th', { text: 'Description' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '4', class: 'empty', text: 'Aucune actualité.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 6. RÉALISATIONS & PROJETS
      else if (id === 'projects') {
        const items = appData.projects;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Réalisations & Projets' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Ajouter un projet', onclick: () => openProjectModal() })
        );

        const rows = items.map(p => el('tr', {},
          el('td', { 'data-label': 'Titre', text: p.title }),
          el('td', { 'data-label': 'Description', text: p.description || '-' }),
          el('td', { 'data-label': 'État', text: p.status === 'completed' ? 'Terminé' : p.status === 'blocked' ? 'Bloqué' : p.status === 'in_progress' ? 'En cours' : 'Planifié' }),
          el('td', { 'data-label': 'Progression', text: Math.max(0, Math.min(100, Number(p.progress || 0))) + '%' }),
          el('td', { 'data-label': 'Responsable', text: p.owner || '—' }),
          el('td', { 'data-label': 'Live URL', text: p.live_url || '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openProjectModal(p) }),
            el('button', { type: 'button', class: 'btn primary sm', text: 'Espace de travail', onclick: () => openProjectWorkspaceAdmin(p) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('projects', p.id, () => loadTabData('projects')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Description' }), el('th', { text: 'État' }), el('th', { text: 'Progression' }), el('th', { text: 'Responsable' }), el('th', { text: 'Live URL' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '4', class: 'empty', text: 'Aucun projet.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 7. AGENDA & NOTIFICATIONS
      else if (id === 'agenda') {
        const items = appData.agenda;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion de l\'Agenda & Notifications' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Nouvel événement', onclick: () => openAgendaModal() })
        );

        const rows = items.map(ev => el('tr', {},
          el('td', { 'data-label': 'Titre', text: ev.title }),
          el('td', { 'data-label': 'Date', text: fmtDate(ev.starts_on) }),
          el('td', { 'data-label': 'Description', text: ev.description || '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openAgendaModal(ev) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('agenda', ev.id, () => loadTabData('agenda')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Titre' }), el('th', { text: 'Date' }), el('th', { text: 'Description' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '4', class: 'empty', text: 'Aucun événement.' })))
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
      // 8. ÉQUIPE & RÔLES
      else if (id === 'team') {
        const ceoPermission = await TS1.sb.rpc('is_ceo');
        const isCEO = !ceoPermission.error && ceoPermission.data === true;
        const items = appData.team;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion de l\'Équipe & Rôles' }),
          el('button', { type: 'button', class: 'btn primary sm', text: '+ Ajouter un membre', onclick: () => openTeamModal() })
        );

        const rows = items.map(m => el('tr', {},
          el('td', { 'data-label': 'Nom', text: m.full_name }),
          el('td', { 'data-label': 'Rôle', text: m.role }),
          el('td', { 'data-label': 'Pôle', text: m.pole || '-' }),
          el('td', { 'data-label': 'GitHub', text: m.github ? 'Oui' : '-' }),
          el('td', { 'data-label': 'Actions', class: 'actions' },
            el('button', { type: 'button', class: 'btn ghost sm', text: 'Modifier', onclick: () => openTeamModal(m) }),
            el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: () => deleteItem('team', m.id, () => loadTabData('team')) })
          )
        ));

        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Nom' }), el('th', { text: 'Rôle' }), el('th', { text: 'Pôle' }), el('th', { text: 'GitHub' }), el('th', { text: 'Actions' }))),
            el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: '5', class: 'empty', text: 'Aucun membre enregistré.' })))
          )
        );
        const accessSelect = el('select', {}, el('option', { value: '', text: 'Choisir un compte membre' }));
        const accessStatus = el('p', { class: 'dim', text: 'Chargement des comptes…' });
        const grantAccess = el('button', { type: 'button', class: 'btn primary sm', text: 'Autoriser la gestion des événements' });
        const revokeAccess = el('button', { type: 'button', class: 'btn danger sm', text: 'Retirer cette autorisation' });
        const accessPanel = el('section', { class: 'overview-panel event-access-panel' },
          el('div', { class: 'overview-heading' }, el('div', {},
            el('h3', { text: 'Autorisation du secrétaire aux événements' }),
            el('p', { text: 'Le Président peut accorder au compte choisi un accès limité à la rubrique Événements.' }))),
          TS1.field('Compte du secrétaire', accessSelect),
          el('div', { class: 'event-access-actions' }, grantAccess, revokeAccess),
          accessStatus
        );
        const registryAccessSelect = el('select', {}, el('option', { value: '', text: 'Choisir un compte membre' }));
        const registryAccessStatus = el('p', { class: 'dim', text: 'Chargement des comptes…' });
        const grantRegistryAccess = el('button', { type: 'button', class: 'btn primary sm', text: 'Autoriser le registre du personnel' });
        const revokeRegistryAccess = el('button', { type: 'button', class: 'btn danger sm', text: 'Retirer l’accès au registre' });
        const registryAccessPanel = el('section', { class: 'overview-panel event-access-panel' },
          el('div', { class: 'overview-heading' }, el('div', {},
            el('h3', { text: 'Autorisation du registre Excel du personnel' }),
            el('p', { text: 'Le PDG peut accorder au secrétaire un accès limité au registre du personnel, indépendamment des événements.' }))),
          TS1.field('Compte du secrétaire', registryAccessSelect),
          el('div', { class: 'event-access-actions' }, grantRegistryAccess, revokeRegistryAccess),
          registryAccessStatus
        );
        const refreshRegistryAccessProfiles = async () => {
          const result = await TS1.sb.from('profiles').select('id,email,full_name,role,employee_registry_access,active').eq('active', true).order('full_name');
          if (result.error) { registryAccessStatus.textContent = 'Chargement impossible : ' + result.error.message; return; }
          registryAccessSelect.replaceChildren(el('option', { value: '', text: 'Choisir un compte membre' }),
            ...(result.data || []).filter(p => p.role !== 'direction').map(p => el('option', {
              value: p.id, text: (p.full_name || p.email || 'Membre') + (p.employee_registry_access ? ' · accès registre actif' : '')
            })));
          registryAccessStatus.textContent = 'Les droits sont vérifiés par Supabase. Seul le PDG peut les modifier.';
        };
        grantRegistryAccess.onclick = async () => {
          if (!registryAccessSelect.value) { toast('Choisissez un compte membre.', 'err'); return; }
          grantRegistryAccess.disabled = true;
          const result = await TS1.sb.from('profiles').update({ role: 'secretaire', employee_registry_access: true }).eq('id', registryAccessSelect.value);
          grantRegistryAccess.disabled = false;
          if (result.error) { toast('Autorisation refusée : ' + result.error.message, 'err'); return; }
          toast('Accès limité au registre du personnel accordé.', 'ok'); refreshRegistryAccessProfiles();
        };
        revokeRegistryAccess.onclick = async () => {
          if (!registryAccessSelect.value) { toast('Choisissez un compte membre.', 'err'); return; }
          revokeRegistryAccess.disabled = true;
          const current = await TS1.sb.from('profiles').select('admin_access').eq('id', registryAccessSelect.value).maybeSingle();
          if (current.error) { revokeRegistryAccess.disabled = false; toast('Vérification des droits impossible : ' + current.error.message, 'err'); return; }
          const result = await TS1.sb.from('profiles').update({ role: current.data && current.data.admin_access ? 'secretaire' : 'membre', employee_registry_access: false }).eq('id', registryAccessSelect.value);
          revokeRegistryAccess.disabled = false;
          if (result.error) { toast('Retrait impossible : ' + result.error.message, 'err'); return; }
          toast('Accès au registre retiré.', 'ok'); refreshRegistryAccessProfiles();
        };
        const refreshAccessProfiles = async () => {
          const result = await TS1.sb.from('profiles').select('id,email,full_name,role,admin_access,active').eq('active', true).order('full_name');
          if (result.error) {
            accessStatus.textContent = 'Chargement impossible : ' + result.error.message;
            return;
          }
          const profiles = result.data || [];
          accessSelect.replaceChildren(el('option', { value: '', text: 'Choisir un compte membre' }),
            ...profiles.filter(p => p.role !== 'direction').map(p => el('option', {
              value: p.id,
              text: (p.full_name || p.email || 'Membre') + (p.role === 'secretaire' && p.admin_access ? ' · accès événements actif' : '')
            })));
          accessStatus.textContent = 'Les autorisations sont contrôlées par Supabase. Seul le Président peut les modifier.';
        };
        grantAccess.onclick = async () => {
          if (!accessSelect.value) { toast('Choisissez un compte membre.', 'err'); return; }
          grantAccess.disabled = true;
          const result = await TS1.sb.from('profiles').update({ role: 'secretaire', admin_access: true }).eq('id', accessSelect.value);
          grantAccess.disabled = false;
          if (result.error) { toast('Autorisation refusée : ' + result.error.message, 'err'); return; }
          toast('Accès limité aux événements accordé.', 'ok');
          refreshAccessProfiles();
        };
        revokeAccess.onclick = async () => {
          if (!accessSelect.value) { toast('Choisissez un compte membre.', 'err'); return; }
          revokeAccess.disabled = true;
          const current = await TS1.sb.from('profiles').select('employee_registry_access').eq('id', accessSelect.value).maybeSingle();
          if (current.error) { revokeAccess.disabled = false; toast('Vérification des droits impossible : ' + current.error.message, 'err'); return; }
          const result = await TS1.sb.from('profiles').update({ role: current.data && current.data.employee_registry_access ? 'secretaire' : 'membre', admin_access: false }).eq('id', accessSelect.value);
          revokeAccess.disabled = false;
          if (result.error) { toast('Retrait impossible : ' + result.error.message, 'err'); return; }
          toast('Autorisation retirée.', 'ok');
          refreshAccessProfiles();
        };
        refreshAccessProfiles();
        if (isCEO) refreshRegistryAccessProfiles();
        const chamberAccount = el('select', {}, el('option', { value: '', text: 'Choisir un compte membre' }));
        const chamberRole = el('select', {},
          el('option', { value: 'secretaire', text: 'Secrétaire' }),
          el('option', { value: 'vice_president', text: 'Vice-président' }));
        const chamberStatus = el('p', { class: 'dim', text: 'Le PDG peut ouvrir ou fermer la deuxième chambre administrative.' });
        const grantChamber = el('button', { type: 'button', class: 'btn primary sm', text: 'Accorder l’accès à la deuxième chambre' });
        const revokeChamber = el('button', { type: 'button', class: 'btn danger sm', text: 'Retirer l’accès à la deuxième chambre' });
        const chamberPanel = el('section', { class: 'overview-panel event-access-panel' },
          el('div', { class: 'overview-heading' }, el('div', {},
            el('h3', { text: 'Deuxième chambre · Secrétaire et vice-président' }),
            el('p', { text: 'Le compte autorisé retrouve les rubriques de gestion. Les suppressions sensibles sont envoyées au PDG pour décision.' }))),
          TS1.field('Compte', chamberAccount), TS1.field('Fonction dans la chambre', chamberRole),
          el('div', { class: 'event-access-actions' }, grantChamber, revokeChamber), chamberStatus);
        const refreshChamberAccounts = async () => {
          const result = await TS1.sb.from('profiles').select('id,email,full_name,role,admin_chamber_access,active').eq('active', true).order('full_name');
          if (result.error) { chamberStatus.textContent = 'Chargement impossible : ' + result.error.message; return; }
          chamberAccount.replaceChildren(el('option', { value: '', text: 'Choisir un compte membre' }),
            ...(result.data || []).filter(p => p.role !== 'direction').map(p => el('option', {
              value: p.id, text: (p.full_name || p.email || 'Membre') +
                (p.admin_chamber_access ? ' · chambre active (' + (p.role === 'vice_president' ? 'vice-président' : 'secrétaire') + ')' : '')
            })));
        };
        grantChamber.onclick = async () => {
          if (!isCEO) return;
          if (!chamberAccount.value) { toast('Choisissez un compte.', 'err'); return; }
          grantChamber.disabled = true;
          const result = await TS1.sb.from('profiles').update({
            role: chamberRole.value, admin_chamber_access: true
          }).eq('id', chamberAccount.value);
          grantChamber.disabled = false;
          if (result.error) { toast('Autorisation impossible : ' + result.error.message, 'err'); return; }
          toast('Accès à la deuxième chambre accordé.', 'ok'); refreshChamberAccounts();
        };
        revokeChamber.onclick = async () => {
          if (!isCEO) return;
          if (!chamberAccount.value) { toast('Choisissez un compte.', 'err'); return; }
          revokeChamber.disabled = true;
          const result = await TS1.sb.from('profiles').update({
            role: 'membre', admin_chamber_access: false
          }).eq('id', chamberAccount.value);
          revokeChamber.disabled = false;
          if (result.error) { toast('Retrait impossible : ' + result.error.message, 'err'); return; }
          toast('Accès à la deuxième chambre retiré.', 'ok'); refreshChamberAccounts();
        };
        if (isCEO) refreshChamberAccounts();
        mainContent.replaceChildren(toolbar, accessPanel, ...(isCEO ? [registryAccessPanel, chamberPanel] : []), table);
      }
      // 9. MANUEL INTERNE & LEADERSHIP
      else if (id === 'manual') {
        const manualText = el('textarea', { rows: 15, style: 'font-family: monospace; font-size: 0.9rem;' }, appData.manual || '');
        const msg = el('p', { class: 'msg' });

        const form = el('form', { class: 'stack panel' },
          el('h2', { text: 'Édition du Manuel Interne & Leadership' }),
          el('p', { class: 'dim', text: 'Modifiez directement le contenu du manuel. Il se met à jour instantanément sur la page dédiée du site officiel.' }),
          manualText,
          msg,
          el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer le manuel' })
        );

        form.onsubmit = e => {
          e.preventDefault();
          appData.manual = manualText.value;
          saveAppData(appData);
          toast('Manuel mis à jour et synchronisé en direct !', 'ok');
        };
        mainContent.replaceChildren(form);
      }
      // 10. LIENS INTERNES
      else if (id === 'links') {
        const items = appData.links;
        const toolbar = el('div', { class: 'toolbar' },
          el('h2', { text: 'Gestion des Liens Internes' })
        );
        const rows = items.map(l => el('tr', {},
          el('td', { 'data-label': 'Libellé', text: l.label }),
          el('td', { 'data-label': 'URL', text: l.url })
        ));
        const table = el('div', { class: 'table-wrap' },
          el('table', {},
            el('thead', {}, el('tr', {}, el('th', { text: 'Libellé' }), el('th', { text: 'URL' }))),
            el('tbody', {}, rows)
          )
        );
        mainContent.replaceChildren(toolbar, table);
      }
    }

    async function deleteItem(category, id, onSuccess) {
      appData = getAppData();
      const item = (appData[category] || []).find(x => String(x.id) === String(id));
      if (!item) { toast('Élément introuvable.', 'err'); return; }
      if (!isCEO) {
        if (!isChamberOperator) { toast('Vous ne disposez pas du droit de suppression.', 'err'); return; }
        const reason = window.prompt('Motif obligatoire de la demande de suppression :');
        if (!String(reason || '').trim() || reason.trim().length < 8) {
          toast('La demande doit contenir un motif d’au moins 8 caractères.', 'err'); return;
        }
        const label = item.title || item.full_name || item.name || item.label || 'Élément sans titre';
        const sent = await TS1.sb.rpc('submit_admin_action_request', {
          p_section_key: category, p_item_id: String(id), p_item_label: String(label), p_reason: reason.trim()
        });
        if (sent.error) { toast('Demande non transmise : ' + sent.error.message, 'err'); return; }
        toast('Demande transmise au PDG. Aucun élément n’a été supprimé.', 'ok');
        return;
      }
      if (!confirm('Voulez-vous supprimer définitivement cet élément ? Cette action est immédiate et réservée au PDG.')) return;
      appData[category] = appData[category].filter(x => String(x.id) !== String(id));
      await saveAppData(appData);
      toast('Suppression effectuée par le PDG.', 'ok');
      onSuccess();
    }

    // --- MODALES D'AJOUT / MODIFICATION PROFESSIONNELLES ---

    function openVideoModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '', maxlength: 150 });
      const tagIn = el('input', { type: 'text', value: item ? item.tag || '' : '', placeholder: 'Code, IoT, Design' });
      const dateIn = el('input', { type: 'date', value: item ? item.recorded_on || '' : '' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const urlIn = el('input', { type: 'url', value: item && !item.video_url?.startsWith('data:') ? item.video_url : '', placeholder: 'https://youtube.com/... (ou importer un fichier ci-dessous)' });
      
      const fileIn = el('input', { type: 'file', accept: 'video/*' });
      let videoBase64 = item?.video_url?.startsWith('data:') ? item.video_url : '';

      fileIn.onchange = e => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = event => {
            videoBase64 = event.target.result;
            toast('Vidéo importée avec succès !', 'ok');
          };
          reader.readAsDataURL(file);
        }
      };

      const form = el('form', { class: 'stack' },
        TS1.field('Titre de la formation', titleIn),
        TS1.field('Tag / Catégorie', tagIn),
        TS1.field('Date de publication', dateIn),
        TS1.field('Description', descIn),
        TS1.field('Lien URL de la vidéo (YouTube, etc.)', urlIn),
        TS1.field('Ou importer le fichier vidéo directement (.mp4)', fileIn),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer la formation' })
      );

      let dlg;
      form.onsubmit = e => {
        e.preventDefault();
        appData = getAppData();
        const finalVideoUrl = videoBase64 || urlIn.value.trim();
        const payload = { 
          id: item ? item.id : 'v_' + Date.now(), 
          title: titleIn.value.trim(), 
          tag: tagIn.value.trim(), 
          recorded_on: dateIn.value, 
          description: descIn.value.trim(),
          video_url: finalVideoUrl 
        };
        if (item) {
          appData.videos = appData.videos.map(v => v.id === item.id ? payload : v);
        } else {
          appData.videos.unshift(payload);
        }
        saveAppData(appData);
        toast('Formation enregistrée et synchronisée !', 'ok');
        dlg.close();
        loadTabData('videos');
      };
      dlg = TS1.dialog(item ? 'Modifier la formation' : 'Nouvelle formation & vidéo', form);
    }

    function printMemberRecord(member, record, docs) {
      const data = record && record.personal_data || {};
      const esc = value => String(value || '—').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const labels = {
        date_of_birth:'Date de naissance',phone:'Téléphone',email:'E-mail',address:'Adresse',
        emergency_contact:'Contact à prévenir',position:'Fonction / poste',start_date:'Date d’entrée',status:'Statut administratif'
      };
      const detailRows = Object.entries(labels).map(([key,label]) =>
        '<tr><th>' + esc(label) + '</th><td>' + esc(data[key] || (key === 'email' ? member.email : key === 'position' ? member.role : '')) + '</td></tr>').join('');
      const docRows = docs.length ? docs.map(doc => '<tr><td>' + esc(doc.title || doc.file_name) + '</td><td>' + esc(doc.document_type) + '</td><td>' + esc(new Date(doc.created_at).toLocaleDateString('fr-FR')) + '</td></tr>').join('') : '<tr><td colspan="3">Aucun document indexé.</td></tr>';
      const popup = window.open('', '_blank');
      if (!popup) { toast('Autorisez les fenêtres pop-up pour générer la fiche PDF.', 'err'); return; }
      popup.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Dossier - ' + esc(member.full_name) + '</title><style>body{font:14px Arial,sans-serif;color:#182334;margin:32px}h1{font-size:22px;margin:0 0 5px}p{color:#526174}.notice{padding:10px;background:#eef4fb;border:1px solid #d6e2ef;margin:18px 0}table{width:100%;border-collapse:collapse;margin:15px 0 25px}th,td{border:1px solid #d8e0e9;padding:9px;text-align:left}th{width:32%;background:#f3f6fa}.docs th{width:auto}@media print{body{margin:18mm}.notice{break-inside:avoid}}</style></head><body><h1>TECH-STONE ONE — Dossier administratif</h1><p>Fiche individuelle · Document confidentiel</p><div class="notice"><strong>' + esc(member.full_name) + '</strong><br>' + esc(member.role) + ' · ' + esc(member.pole) + '<br>Édité le ' + esc(new Date().toLocaleDateString('fr-FR')) + '</div><h2>Informations administratives</h2><table>' + detailRows + '</table><h2>Documents référencés</h2><table class="docs"><thead><tr><th>Intitulé</th><th>Catégorie</th><th>Date d’ajout</th></tr></thead><tbody>' + docRows + '</tbody></table><p>Les fichiers originaux ne sont pas incorporés à cette fiche. Ils restent dans le stockage privé de TECH-STONE ONE.</p><script>window.onload=()=>window.print();<\/script></body></html>');
      popup.document.close();
    }

    async function openMemberRecord(member) {
      const sb = TS1.sb;
      const key = String(member.id);
      const loading = el('p', { class: 'dim', text: 'Chargement du dossier…' });
      const dlg = TS1.dialog('Dossier administratif · ' + (member.full_name || 'Membre'), loading);
      const [recordResult, docsResult] = await Promise.all([
        sb.from('member_dossiers').select('*').eq('member_key', key).maybeSingle(),
        sb.from('member_documents').select('*').eq('member_key', key).order('created_at', { ascending: false })
      ]);
      if (recordResult.error || docsResult.error) {
        loading.className = 'msg err';
        loading.textContent = 'Impossible de charger le dossier : ' + (recordResult.error || docsResult.error).message;
        return;
      }
      const record = recordResult.data || {};
      const data = record.personal_data || {};
      const fields = [
        ['date_of_birth','Date de naissance','date'],['phone','Téléphone','tel'],
        ['email','E-mail','email'],['address','Adresse','text'],
        ['emergency_contact','Contact à prévenir','text'],['position','Fonction / poste','text'],
        ['start_date','Date d’entrée','date'],['status','Statut administratif','text']
      ];
      const inputs = {};
      const form = el('form', { class: 'stack member-record-form' },
        el('div', { class: 'member-record-profile' },
          member.photo_url ? el('img', { src: member.photo_url, alt: 'Photo de ' + member.full_name }) : el('div', { class: 'member-record-avatar', text: (member.full_name || '?').slice(0,1).toUpperCase() }),
          el('div', {}, el('strong', { text: member.full_name || 'Membre' }), el('small', { text: member.role || 'Fonction non précisée' }))),
        el('h3', { text: 'Informations personnelles et administratives' }),
        ...fields.map(([key,label,type]) => {
          inputs[key] = el('input', { type, value: data[key] || (key === 'email' ? member.email || '' : key === 'position' ? member.role || '' : '') });
          return TS1.field(label, inputs[key]);
        }),
        TS1.field('Notes administratives (accès direction uniquement)', el('textarea', { id: 'memberRecordNotes', rows: 3 }, record.notes || '')),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer les informations' })
      );
      form.onsubmit = async event => {
        event.preventDefault();
        const payload = {};
        fields.forEach(([k]) => { payload[k] = inputs[k].value.trim(); });
        const { data: auth } = await sb.auth.getUser();
        const { error } = await sb.from('member_dossiers').upsert({
          member_key: key, member_name: member.full_name || 'Membre',
          personal_data: payload, notes: form.querySelector('#memberRecordNotes').value.trim(),
          created_by: auth.user ? auth.user.id : null, updated_at: new Date().toISOString()
        }, { onConflict: 'member_key' });
        if (error) { toast('Enregistrement impossible : ' + error.message, 'err'); return; }
        toast('Dossier administratif enregistré.', 'ok');
      };
      const docType = el('select', {},
        ...[['identity','Pièce d’identité / passeport'],['passport_photo','Photo passeport'],['cv','CV'],['letter','Lettre'],['certificate','Diplôme / attestation'],['contract','Contrat / engagement'],['other','Autre document']].map(([v,l]) => el('option', { value: v, text: l })));
      const title = el('input', { type: 'text', placeholder: 'Nom du document', required: true });
      const fileInput = el('input', { type: 'file', accept: '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt' });
      const uploadBtn = el('button', { type: 'button', class: 'btn primary', text: 'Ajouter le document' });
      const docsList = el('div', { class: 'member-record-documents' });
      let activePreviewUrl = null;
      let dossierNodes = null;
      const showDossier = () => {
        if (activePreviewUrl) { URL.revokeObjectURL(activePreviewUrl); activePreviewUrl = null; }
        if (dossierNodes) dlg.querySelector('.dlg-body').replaceChildren(...dossierNodes);
      };
      const openPrivateDocument = async doc => {
        const body = dlg.querySelector('.dlg-body');
        body.replaceChildren(el('p', { class: 'dim', text: 'Ouverture sécurisée du document…' }));
        const result = await sb.storage.from('ts1-member-records').download(doc.storage_path);
        if (result.error || !result.data) {
          body.replaceChildren(el('p', { class: 'msg err', text: 'Ouverture impossible : ' + (result.error ? result.error.message : 'fichier introuvable') }),
            el('button', { type: 'button', class: 'btn ghost', text: 'Retour au dossier', onclick: showDossier }));
          return;
        }
        const blob = result.data;
        const mime = doc.mime_type || blob.type || '';
        const fileName = doc.file_name || doc.title || 'Document';
        const back = el('button', { type: 'button', class: 'btn ghost', text: '← Retour au dossier', onclick: showDossier });
        const heading = el('div', { class: 'member-record-preview-heading' },
          el('div', {}, el('strong', { text: doc.title || fileName }),
            el('small', { text: 'Aperçu confidentiel · document chargé dans cette page administrateur' })),
          back
        );
        let viewer;
        if (mime === 'application/pdf' || /\.pdf$/i.test(fileName)) {
          activePreviewUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
          viewer = el('iframe', { class: 'member-record-pdf-preview', title: 'Aperçu du document confidentiel', src: activePreviewUrl + '#toolbar=0&navpanes=0&scrollbar=1' });
        } else if (mime.startsWith('image/')) {
          activePreviewUrl = URL.createObjectURL(blob);
          viewer = el('img', { class: 'member-record-image-preview', src: activePreviewUrl, alt: 'Aperçu de ' + fileName });
        } else {
          viewer = el('div', { class: 'member-record-preview-unavailable' },
            el('strong', { text: 'Aperçu intégré non disponible pour ce format.' }),
            el('p', { text: 'Pour protéger la confidentialité, ce fichier ne sera pas ouvert dans un nouvel onglet ni téléchargé automatiquement. Ajoutez une version PDF du CV pour le consulter directement ici.' })
          );
        }
        body.replaceChildren(heading, viewer);
      };
      const renderDocs = docs => docsList.replaceChildren(...(docs.length ? docs.map(doc =>
        el('article', { class: 'member-record-document' },
          el('div', {}, el('strong', { text: doc.title || doc.file_name }),
            el('small', { text: doc.document_type + ' · ' + new Date(doc.created_at).toLocaleDateString('fr-FR') })),
          el('button', { type: 'button', class: 'btn ghost sm', text: 'Ouvrir dans l’administration', onclick: () => openPrivateDocument(doc) })
        )) : [el('p', { class: 'empty-state', text: 'Aucun document dans ce dossier.' })]));
      let docs = docsResult.data || [];
      renderDocs(docs);
      uploadBtn.onclick = async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file || !title.value.trim()) { toast('Choisissez un fichier et indiquez son intitulé.', 'err'); return; }
        if (file.size > 25 * 1024 * 1024) { toast('Le fichier dépasse 25 Mo.', 'err'); return; }
        uploadBtn.disabled = true; uploadBtn.textContent = 'Envoi…';
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = key + '/' + Date.now() + '_' + safeName;
        const uploaded = await sb.storage.from('ts1-member-records').upload(path, file, { upsert: false });
        if (uploaded.error) {
          toast('Envoi impossible : ' + uploaded.error.message, 'err');
          uploadBtn.disabled = false; uploadBtn.textContent = 'Ajouter le document'; return;
        }
        const { data: auth } = await sb.auth.getUser();
        const inserted = await sb.from('member_documents').insert({
          member_key: key, title: title.value.trim(), document_type: docType.value,
          storage_path: path, file_name: file.name, mime_type: file.type || null,
          file_size: file.size, uploaded_by: auth.user ? auth.user.id : null
        }).select('*').single();
        if (inserted.error) {
          await sb.storage.from('ts1-member-records').remove([path]);
          toast('Fichier envoyé mais indexation impossible : ' + inserted.error.message, 'err');
        } else {
          docs = [inserted.data, ...docs]; renderDocs(docs); title.value = ''; fileInput.value = '';
          toast('Document ajouté au dossier.', 'ok');
        }
        uploadBtn.disabled = false; uploadBtn.textContent = 'Ajouter le document';
      };
      const printBtn = el('button', { type: 'button', class: 'btn ghost', text: 'Imprimer / PDF', onclick: () => printMemberRecord(member, record, docs) });
      const docsPanel = el('section', { class: 'member-record-doc-panel' },
        el('div', { class: 'member-record-doc-heading' }, el('h3', { text: 'Documents et pièces jointes' }), printBtn),
        TS1.field('Catégorie', docType), TS1.field('Intitulé', title),
        TS1.field('Fichier (25 Mo maximum)', fileInput), uploadBtn, docsList);
      dossierNodes = [form, docsPanel];
      dlg.querySelector('.dlg-body').replaceChildren(...dossierNodes);
      dlg.addEventListener('close', () => {
        if (activePreviewUrl) URL.revokeObjectURL(activePreviewUrl);
        activePreviewUrl = null;
      }, { once: true });
    }

    function openTeamModal(item = null) {
      const nameIn = el('input', { type: 'text', required: true, value: item ? item.full_name : '' });
      const emailIn = el('input', { type: 'email', value: item ? item.email || '' : '' });
      const roleIn = el('input', { type: 'text', required: true, value: item ? item.role : '' });
      const poleIn = el('input', { type: 'text', value: item ? item.pole || '' : '' });
      const categoryIn = el('select', { value: item ? item.category || 'web' : 'web' },
        el('option', { value: 'web', text: 'Web Dev' }), el('option', { value: 'design', text: 'Design' }),
        el('option', { value: 'elec', text: 'Électronique & IoT' }), el('option', { value: 'market', text: 'Marketing' }),
        el('option', { value: 'academy', text: 'Academy & Leadership' }));
      const photoIn = el('input', { type: 'text', value: item ? item.photo_url || '' : '', placeholder: 'image/photo.jpg ou URL HTTPS' });
      const motiIn = el('textarea', { rows: 2 }, item ? item.motivation || '' : '');
      const ghIn = el('input', { type: 'url', value: item ? item.github || '' : '' });
      const liIn = el('input', { type: 'url', value: item ? item.linkedin || '' : '' });
      const portIn = el('input', { type: 'url', value: item ? item.portfolio || '' : '' });
      const activeIn = el('input', { type: 'checkbox', checked: !item || item.active !== false });
      const form = el('form', { class: 'stack' },
        TS1.field('Nom complet', nameIn), TS1.field('Adresse Email (facultatif)', emailIn),
        TS1.field('Rôle principal', roleIn), TS1.field('Pôle', poleIn), TS1.field('Catégorie de filtre', categoryIn),
        TS1.field('Photo (chemin ou URL HTTPS)', photoIn), TS1.field('Biographie / Motivation', motiIn),
        TS1.field('Lien GitHub', ghIn), TS1.field('Lien LinkedIn', liIn),
        TS1.field('Portfolio', portIn), el('label', { class: 'check' }, activeIn, el('span', { text: 'Afficher ce membre sur le site public' })),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer le membre' })
      );
      let dlg;
      form.onsubmit = e => {
        e.preventDefault();
        appData = getAppData();
        const payload = { id: item ? item.id : 't_' + Date.now(), full_name: nameIn.value.trim(),
          email: emailIn.value.trim(), role: roleIn.value.trim(), pole: poleIn.value.trim(),
          category: categoryIn.value, photo_url: photoIn.value.trim(), motivation: motiIn.value.trim(),
          github: ghIn.value.trim(), linkedin: liIn.value.trim(), portfolio: portIn.value.trim(), active: activeIn.checked };
        if (item) appData.team = appData.team.map(m => m.id === item.id ? payload : m);
        else appData.team.unshift(payload);
        saveAppData(appData); dlg.close(); loadTabData('team');
      };
      dlg = TS1.dialog(item ? 'Modifier le membre' : 'Ajouter un membre à l’équipe', form);
    }

    function openExpertiseModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const iconIn = el('input', { type: 'text', value: item ? item.icon || '' : '', placeholder: 'fa-code' });
      const form = el('form', { class: 'stack' },
        TS1.field('Titre', titleIn), TS1.field('Description', descIn), TS1.field('Icône FontAwesome', iconIn),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer' })
      );
      let dlg;
      form.onsubmit = e => {
        e.preventDefault();
        appData = getAppData();
        const payload = { id: item ? item.id : 'e_' + Date.now(), title: titleIn.value.trim(), description: descIn.value.trim(), icon: iconIn.value.trim() };
        if (item) appData.expertises = appData.expertises.map(x => x.id === item.id ? payload : x);
        else appData.expertises.unshift(payload);
        saveAppData(appData);
        toast('Expertise enregistrée', 'ok');
        dlg.close();
        loadTabData('expertises');
      };
      dlg = TS1.dialog(item ? 'Modifier l\'expertise' : 'Nouvelle expertise', form);
    }

    function openEventModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '' });
      const badgeIn = el('input', { type: 'text', value: item ? item.badge || '' : '' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const imageIn = el('input', { type: 'text', value: item ? item.image_url || '' : '', placeholder: 'Chemin image/ ou URL HTTPS (facultatif)' });
      const detailIn = el('input', { type: 'text', value: item ? item.detail || '' : '' });
      const mediaInput = el('input', { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime' });
      const mediaHelp = el('p', { class: 'dim', text: 'Ajoutez plusieurs photos et vidéos (JPG, PNG, WebP, GIF, MP4, WebM ou MOV). Maximum 100 Mo par fichier et 12 médias par événement.' });
      const existingMedia = Array.isArray(item && item.media) ? item.media : [];
      const mediaChecks = existingMedia.map(media => {
        const check = el('input', { type: 'checkbox', checked: true });
        const label = el('label', { class: 'event-media-existing' }, check, el('span', { text: (media.type === 'video' ? 'Vidéo · ' : 'Photo · ') + (media.name || 'Média déjà publié') }));
        return { media, check, label };
      });
      const existingWrap = el('div', { class: 'event-media-existing-list' },
        ...(mediaChecks.length ? mediaChecks.map(x => x.label) : [el('p', { class: 'dim', text: 'Aucun média supplémentaire enregistré pour cet événement.' })]));
      const uploadStatus = el('p', { class: 'dim', 'aria-live': 'polite', text: 'Les médias seront ajoutés à la publication après validation.' });
      const saveButton = el('button', { type: 'submit', class: 'btn primary', text: item ? 'Enregistrer les modifications' : 'Publier l’événement' });
      const form = el('form', { class: 'stack' },
        TS1.field('Titre', titleIn), TS1.field('Badge / catégorie', badgeIn),
        TS1.field('Description', descIn), TS1.field('Image principale (chemin ou URL HTTPS)', imageIn),
        TS1.field('Texte complémentaire', detailIn),
        el('div', { class: 'field' }, el('label', { text: 'Photos et vidéos de l’événement' }), mediaInput, mediaHelp),
        el('div', { class: 'field' }, el('label', { text: 'Médias déjà publiés · décochez pour retirer' }), existingWrap),
        uploadStatus, saveButton
      );
      let dlg;
      form.onsubmit = async e => {
        e.preventDefault();
        const selectedFiles = Array.from(mediaInput.files || []);
        const keptMedia = mediaChecks.filter(x => x.check.checked).map(x => x.media);
        if (keptMedia.length + selectedFiles.length > 12) {
          toast('Un événement peut contenir au maximum 12 médias.', 'err');
          return;
        }
        const allowed = ['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'];
        const tooLarge = selectedFiles.find(file => file.size > 100 * 1024 * 1024);
        const invalid = selectedFiles.find(file => !allowed.includes(file.type));
        if (tooLarge || invalid) {
          toast(tooLarge ? 'Un fichier dépasse la limite de 100 Mo.' : 'Format non autorisé pour les médias.', 'err');
          return;
        }
        saveButton.disabled = true;
        saveButton.textContent = 'Publication en cours…';
        try {
          appData = getAppData();
          const eventId = item ? item.id : 'ev_' + Date.now();
          const uploaded = [];
          for (let index = 0; index < selectedFiles.length; index++) {
            const file = selectedFiles[index];
            uploadStatus.textContent = 'Envoi du média ' + (index + 1) + '/' + selectedFiles.length + ' : ' + file.name;
            const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-90) || 'media';
            const path = 'events/' + eventId + '/' + Date.now() + '_' + index + '_' + safeName;
            const result = await TS1.sb.storage.from('ts1-event-media').upload(path, file, { contentType: file.type, upsert: false });
            if (result.error) throw result.error;
            const publicResult = TS1.sb.storage.from('ts1-event-media').getPublicUrl(path);
            uploaded.push({ path, url: publicResult.data.publicUrl, type: file.type.startsWith('video/') ? 'video' : 'image', mime_type: file.type, name: file.name });
          }
          const payload = {
            id: eventId, title: titleIn.value.trim(), badge: badgeIn.value.trim(),
            description: descIn.value.trim(), image_url: imageIn.value.trim(), detail: detailIn.value.trim(),
            media: keptMedia.concat(uploaded)
          };
          if (item) appData.events = appData.events.map(x => x.id === item.id ? payload : x);
          else appData.events.unshift(payload);
          await saveAppData(appData);
          const confirmation = await TS1.sb.from('site_content').select('content').eq('id', 'main').maybeSingle();
          const savedEvent = confirmation.data && confirmation.data.content && Array.isArray(confirmation.data.content.events)
            ? confirmation.data.content.events.find(x => x.id === eventId) : null;
          if (confirmation.error || !savedEvent || savedEvent.title !== payload.title ||
              (Array.isArray(savedEvent.media) ? savedEvent.media.length : 0) !== payload.media.length) {
            throw new Error('La sauvegarde centrale n’a pas pu être confirmée.');
          }
          const removed = mediaChecks.filter(x => !x.check.checked && x.media.path).map(x => x.media.path);
          if (removed.length) await TS1.sb.storage.from('ts1-event-media').remove(removed);
          toast('Événement et médias enregistrés.', 'ok');
          dlg.close();
          loadTabData('events');
        } catch (error) {
          toast('Publication impossible : ' + (error.message || 'erreur inconnue'), 'err');
          saveButton.disabled = false;
          saveButton.textContent = item ? 'Enregistrer les modifications' : 'Publier l’événement';
          uploadStatus.textContent = 'Vérifiez votre connexion et réessayez.';
        }
      };
      dlg = TS1.dialog(item ? 'Modifier l’événement' : 'Nouvel événement', form);
    }

    function openNewsModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '' });
      const sourceIn = el('input', { type: 'text', value: item ? item.source || 'TS NEWS' : 'TS NEWS' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const form = el('form', { class: 'stack' },
        TS1.field('Titre', titleIn), TS1.field('Source', sourceIn), TS1.field('Description', descIn),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer' })
      );
      let dlg;
      form.onsubmit = e => {
        e.preventDefault();
        appData = getAppData();
        const payload = { id: item ? item.id : 'n_' + Date.now(), title: titleIn.value.trim(), source: sourceIn.value.trim(), description: descIn.value.trim() };
        if (item) appData.news = appData.news.map(x => x.id === item.id ? payload : x);
        else appData.news.unshift(payload);
        saveAppData(appData);
        toast('Actualité enregistrée', 'ok');
        dlg.close();
        loadTabData('news');
      };
      dlg = TS1.dialog(item ? 'Modifier l\'actualité' : 'Nouvelle actualité', form);
    }

    function openProjectModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const imageIn = el('input', { type: 'text', value: item ? item.image_url || '' : '', placeholder: 'projets/mon-projet.png ou URL HTTPS' });
      const liveIn = el('input', { type: 'url', value: item ? item.live_url || '' : '', placeholder: 'https://...' });
      const sourceIn = el('input', { type: 'url', value: item ? item.source_url || '' : '', placeholder: 'https://github.com/...' });
      const statusIn = el('select', { value: item ? item.status || 'in_progress' : 'planned' }, el('option', { value: 'planned', text: 'Planifié' }), el('option', { value: 'in_progress', text: 'En cours' }), el('option', { value: 'blocked', text: 'Bloqué' }), el('option', { value: 'completed', text: 'Terminé' }));
      const progressIn = el('input', { type: 'number', min: '0', max: '100', value: item ? Number(item.progress || 0) : 0 });
      const ownerIn = el('input', { type: 'text', value: item ? item.owner || '' : '', placeholder: 'Responsable du projet' });
      const form = el('form', { class: 'stack' }, TS1.field('Titre', titleIn), TS1.field('Description', descIn),
        TS1.field('Image (chemin ou URL HTTPS)', imageIn), TS1.field('Lien du projet', liveIn),
        TS1.field('Code source', sourceIn), TS1.field('État du projet', statusIn), TS1.field('Progression estimée (%)', progressIn), TS1.field('Responsable', ownerIn),
        el('p', { class: 'dim', text: 'Progression déclarée manuellement par la direction. Elle ne mesure pas encore automatiquement les tâches.' }), el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer' }));
      let dlg;
      form.onsubmit = e => {
        e.preventDefault(); appData = getAppData();
        const payload = { id: item ? item.id : 'p_' + Date.now(), title: titleIn.value.trim(),
          description: descIn.value.trim(), image_url: imageIn.value.trim(), live_url: liveIn.value.trim(), source_url: sourceIn.value.trim(), status: statusIn.value, progress: Math.max(0, Math.min(100, Number(progressIn.value || 0))), owner: ownerIn.value.trim() };
        if (item) appData.projects = appData.projects.map(x => x.id === item.id ? payload : x);
        else appData.projects.unshift(payload);
        saveAppData(appData); dlg.close(); loadTabData('projects');
      };
      dlg = TS1.dialog(item ? 'Modifier le projet' : 'Nouveau projet', form);
    }

    async function openProjectWorkspaceAdmin(project) {
      const sb = TS1.sb;
      const [profilesResult, membershipsResult, tasksResult] = await Promise.all([
        sb.from('profiles').select('id,full_name,email,active').eq('active', true).order('full_name'),
        sb.from('project_memberships').select('id,user_id,role').eq('project_key', String(project.id)),
        sb.from('project_tasks').select('*').eq('project_key', String(project.id)).order('created_at', { ascending: false })
      ]);
      if (profilesResult.error || membershipsResult.error || tasksResult.error) {
        toast('Impossible de charger les données du projet : ' + (profilesResult.error || membershipsResult.error || tasksResult.error).message, 'err');
        return;
      }
      const profiles = profilesResult.data || [];
      let memberships = membershipsResult.data || [];
      let tasks = tasksResult.data || [];
      const profileName = id => { const p = profiles.find(x => x.id === id); return p ? (p.full_name || p.email) : 'Membre'; };
      const memberSelect = () => el('select', { required: true }, el('option', { value: '', text: 'Choisir un membre' }), ...profiles.filter(p => !memberships.some(m => m.user_id === p.id)).map(p => el('option', { value: p.id, text: (p.full_name || p.email) + ' · ' + p.email })));
      const roleSelect = el('select', {}, el('option', { value: 'member', text: 'Membre' }), el('option', { value: 'lead', text: 'Responsable' }));
      const addMemberSelect = memberSelect();
      const addMemberButton = el('button', { type: 'button', class: 'btn primary sm', text: 'Ajouter au projet' });
      const memberList = el('div', { class: 'workspace-admin-members' });
      const taskTitle = el('input', { type: 'text', required: true, placeholder: 'Ex. Préparer la maquette de l’application' });
      const taskDesc = el('textarea', { rows: 2, placeholder: 'Consignes et résultat attendu (facultatif)' });
      const taskAssignee = el('select', {}, el('option', { value: '', text: 'Non attribuée' }), ...profiles.map(p => el('option', { value: p.id, text: p.full_name || p.email })));
      const dueDate = el('input', { type: 'date' });
      const taskList = el('div', { class: 'workspace-admin-tasks' });
      const fileInput = el('input', { type: 'file' });
      const fileUpload = el('button', { type: 'button', class: 'btn primary sm', text: 'Déposer un document' });
      const fileList = el('div', { class: 'workspace-admin-tasks' });
      const report = el('div', { class: 'project-admin-report' });
      let projectFiles = [];
      const refreshFiles = () => fileList.replaceChildren(...(projectFiles.length ? projectFiles.map(file => el('div', { class: 'workspace-admin-row' },
        el('span', {}, el('strong', { text: file.file_name }), el('small', { text: 'Déposé le ' + new Date(file.created_at).toLocaleDateString('fr-FR') })),
        el('button', { type: 'button', class: 'btn ghost sm', text: 'Télécharger', onclick: async () => {
          const signed = await sb.storage.from('ts1-project-deliverables').createSignedUrl(file.file_url, 90);
          if (signed.error) { toast('Téléchargement impossible : ' + signed.error.message, 'err'); return; }
          window.open(signed.data.signedUrl, '_blank', 'noopener');
        } })
      )) : [emptyBox('Aucun livrable déposé pour ce projet.')]));
      fileUpload.onclick = async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) { toast('Sélectionnez un document.', 'err'); return; }
        if (file.size > 25 * 1024 * 1024) { toast('Le fichier dépasse 25 Mo.', 'err'); return; }
        fileUpload.disabled = true;
        const path = String(project.id) + '/' + user.id + '/' + Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const uploaded = await sb.storage.from('ts1-project-deliverables').upload(path, file, { upsert: false });
        if (uploaded.error) { fileUpload.disabled = false; toast('Dépôt impossible : ' + uploaded.error.message, 'err'); return; }
        const saved = await sb.from('project_files').insert({ project_key: String(project.id), user_id: user.id, file_name: file.name, file_url: path }).select().single();
        fileUpload.disabled = false;
        if (saved.error) { await sb.storage.from('ts1-project-deliverables').remove([path]); toast('Enregistrement impossible : ' + saved.error.message, 'err'); return; }
        projectFiles.unshift(saved.data); refreshFiles(); fileInput.value = ''; toast('Document ajouté au projet.', 'ok');
      };

      const refresh = () => {
        memberList.replaceChildren(...(memberships.length ? memberships.map(m => el('div', { class: 'workspace-admin-row' },
          el('span', {}, el('strong', { text: profileName(m.user_id) }), el('small', { text: m.role === 'lead' ? 'Responsable' : 'Membre' })),
          el('button', { type: 'button', class: 'btn danger sm', text: 'Retirer', onclick: async () => {
            const result = await sb.from('project_memberships').delete().eq('id', m.id);
            if (result.error) { toast('Retrait impossible : ' + result.error.message, 'err'); return; }
            memberships = memberships.filter(x => x.id !== m.id); refresh();
          } })
        )) : [emptyBox('Aucun membre affecté.')]));
        addMemberSelect.replaceChildren(el('option', { value: '', text: 'Choisir un membre' }), ...profiles.filter(p => !memberships.some(m => m.user_id === p.id)).map(p => el('option', { value: p.id, text: (p.full_name || p.email) + ' · ' + p.email })));
        taskList.replaceChildren(...(tasks.length ? tasks.map(t => el('div', { class: 'workspace-admin-row' },
          el('span', {}, el('strong', { text: t.title }), el('small', { text: (t.assigned_to ? profileName(t.assigned_to) : 'Non attribuée') + ' · ' + ({todo:'À faire',in_progress:'En cours',blocked:'Bloquée',done:'Terminée'}[t.status] || t.status) })),
          el('button', { type: 'button', class: 'btn danger sm', text: 'Supprimer', onclick: async () => {
            const result = await sb.from('project_tasks').delete().eq('id', t.id);
            if (result.error) { toast('Suppression impossible : ' + result.error.message, 'err'); return; }
            tasks = tasks.filter(x => x.id !== t.id); refresh();
          } })
        )) : [emptyBox('Aucune tâche créée.')]));
      };
      addMemberButton.onclick = async () => {
        if (!addMemberSelect.value) { toast('Choisissez un membre.', 'err'); return; }
        const result = await sb.from('project_memberships').insert({ project_key: String(project.id), user_id: addMemberSelect.value, role: roleSelect.value }).select().single();
        if (result.error) { toast('Ajout impossible : ' + result.error.message, 'err'); return; }
        memberships.push(result.data); refresh(); toast('Membre ajouté au projet.', 'ok');
      };
      const taskForm = el('form', { class: 'stack' },
        TS1.field('Titre de la tâche', taskTitle), TS1.field('Consignes', taskDesc),
        TS1.field('Attribuer à', taskAssignee), TS1.field('Date limite', dueDate),
        el('button', { type: 'submit', class: 'btn primary', text: 'Créer la tâche' })
      );
      taskForm.onsubmit = async e => {
        e.preventDefault();
        if (!taskTitle.value.trim()) return;
        const result = await sb.from('project_tasks').insert({
          project_key: String(project.id), title: taskTitle.value.trim(), description: taskDesc.value.trim(),
          assigned_to: taskAssignee.value || null, due_date: dueDate.value || null
        }).select().single();
        if (result.error) { toast('Création impossible : ' + result.error.message, 'err'); return; }
        tasks.unshift(result.data); taskTitle.value = ''; taskDesc.value = ''; dueDate.value = ''; refresh();
        toast('Tâche créée et enregistrée.', 'ok');
      };
      const [filesLoaded, taskReport, activityLoaded] = await Promise.all([
        sb.from('project_files').select('id,file_name,file_url,user_id,created_at').eq('project_key', String(project.id)).order('created_at', { ascending: false }),
        sb.from('project_tasks').select('status').eq('project_key', String(project.id)),
        sb.from('project_activity').select('id,actor_id,activity_type,summary,created_at').eq('project_key', String(project.id)).order('created_at', { ascending: false }).limit(30)
      ]);
      const activityPanel = el('div', { class: 'project-activity-feed' });
      const activity = activityLoaded.data || [];
      activityPanel.replaceChildren(...(activity.length ? activity.map(item => el('article', { class: 'project-activity-item' },
        el('span', { class: 'project-activity-dot' }),
        el('div', {}, el('strong', { text: item.summary }), el('small', { text: new Date(item.created_at).toLocaleString('fr-FR') }))
      )) : [emptyBox('Aucune activité enregistrée pour le moment.')]));
      projectFiles = filesLoaded.data || [];
      const reportTasks = taskReport.data || [];
      const done = reportTasks.filter(t => t.status === 'done').length;
      const blocked = reportTasks.filter(t => t.status === 'blocked').length;
      const inProgress = reportTasks.filter(t => t.status === 'in_progress').length;
      const percent = reportTasks.length ? Math.round(done / reportTasks.length * 100) : 0;
      report.replaceChildren(
        el('div', { class: 'project-report-metric' }, el('span', { text: 'Progression' }), el('strong', { text: percent + '%' })),
        el('div', { class: 'project-report-metric' }, el('span', { text: 'Terminées' }), el('strong', { text: String(done) })),
        el('div', { class: 'project-report-metric' }, el('span', { text: 'En cours' }), el('strong', { text: String(inProgress) })),
        el('div', { class: 'project-report-metric' }, el('span', { text: 'Bloquées' }), el('strong', { text: String(blocked) }))
      );
      refresh();
      refreshFiles();
      const form = el('div', { class: 'project-admin-workspace' },
        el('div', { class: 'project-admin-summary' }, el('span', { class: 'eyebrow', text: 'ESPACE COLLABORATIF' }), el('h3', { text: project.title }), el('p', { class: 'dim', text: 'Affectez les membres et organisez le travail de ce projet.' })),
        el('section', { class: 'workspace-admin-section' }, el('h4', { text: 'Équipe du projet' }), el('div', { class: 'workspace-admin-add' }, addMemberSelect, roleSelect, addMemberButton), memberList),
        el('section', { class: 'workspace-admin-section' }, el('h4', { text: 'Créer une tâche' }), taskForm, el('h4', { text: 'Tâches existantes' }), taskList),
        el('section', { class: 'workspace-admin-section' }, el('h4', { text: 'Rapport de progression' }), report),
        el('section', { class: 'workspace-admin-section' }, el('h4', { text: 'Documents & livrables' }), el('div', { class: 'workspace-admin-add' }, fileInput, fileUpload), fileList),
        el('section', { class: 'workspace-admin-section' }, el('h4', { text: 'Journal d’activité' }), el('p', { class: 'dim', text: 'Historique des actions enregistrées dans cet espace projet.' }), activityPanel)
      );
      TS1.dialog('Gérer le projet · ' + project.title, form);
    }

    function openAgendaModal(item = null) {
      const titleIn = el('input', { type: 'text', required: true, value: item ? item.title : '' });
      const dateIn = el('input', { type: 'date', required: true, value: item ? item.starts_on : '' });
      const descIn = el('textarea', { rows: 2 }, item ? item.description || '' : '');
      const form = el('form', { class: 'stack' },
        TS1.field('Titre', titleIn), TS1.field('Date', dateIn), TS1.field('Description', descIn),
        el('button', { type: 'submit', class: 'btn primary', text: 'Enregistrer' })
      );
      let dlg;
      form.onsubmit = e => {
        e.preventDefault();
        appData = getAppData();
        const payload = { id: item ? item.id : 'ag_' + Date.now(), title: titleIn.value.trim(), starts_on: dateIn.value, description: descIn.value.trim() };
        if (item) appData.agenda = appData.agenda.map(x => x.id === item.id ? payload : x);
        else appData.agenda.unshift(payload);
        saveAppData(appData);
        toast('Agenda enregistré', 'ok');
        dlg.close();
        loadTabData('agenda');
      };
      dlg = TS1.dialog(item ? 'Modifier l\'agenda' : 'Nouvel événement agenda', form);
    }

    switchTab(currentTab);
  }

  const mount = () => {
    let appEl = document.getElementById('app');
    if (!appEl) {
      appEl = document.createElement('div');
      appEl.id = 'app';
      document.body.appendChild(appEl);
    }

    TS1.authGate({
      root: app,
      title: 'Centre de contrôle Admin',
      roles: ['direction', 'secretaire', 'vice_president'],
      requireAdminAccess: false,
      subtitle: 'Pilotage complet, réel et synchronisé de Tech-Stone One.',
      onReady: adminView
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();