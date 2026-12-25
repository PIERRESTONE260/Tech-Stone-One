(function () {
    'use strict';

    const TS1 = {};
    const config = window.TS1_CONFIG || {};
    const supabaseSdk = window.supabase;

    TS1.configured = Boolean(
        config.SUPABASE_URL &&
        config.SUPABASE_ANON_KEY &&
        supabaseSdk &&
        typeof supabaseSdk.createClient === 'function'
    );

    TS1.sb = TS1.configured
        ? supabaseSdk.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        })
        : null;

    function append(node, child) {
        if (child === null || child === undefined || child === false) return;
        if (Array.isArray(child)) { child.forEach(c => append(node, c)); return; }
        node.append(child.nodeType ? child : document.createTextNode(String(child)));
    }

    function el(tag, attrs, ...kids) {
        const n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(k => {
            const v = attrs[k];
            if (v === null || v === undefined || v === false) return;
            if (k === 'class') n.className = v;
            else if (k === 'text') n.textContent = v;
            else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
            else n.setAttribute(k, v === true ? '' : v);
        });
        kids.forEach(c => append(n, c));
        return n;
    }

    function field(label, input) {
        return el('label', { class: 'field' }, el('span', { text: label }), input);
    }

    TS1.el = el;
    TS1.field = field;

    TS1.fmtDate = iso => {
        if (!iso) return '';
        const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
        return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    TS1.fmtDateTime = ts => {
        if (!ts) return '';
        const d = new Date(ts);
        return isNaN(d) ? '' : d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    };

    TS1.safeHttps = value => {
        try {
            const url = new URL(String(value || ''), window.location.href);
            return url.protocol === 'https:' ? url.href : null;
        } catch (_) {
            return null;
        }
    };

    TS1.safeImage = value => {
        const url = TS1.safeHttps(value);
        return url || null;
    };

    TS1.toast = (message, type) => {
        let box = document.getElementById('toasts');
        if (!box) { box = el('div', { id: 'toasts', class: 'toasts' }); document.body.append(box); }
        const t = el('div', { class: 'toast ' + (type || ''), role: 'status', text: message });
        box.append(t);
        setTimeout(() => t.remove(), 5000);
    };

    TS1.dialog = (title, body) => {
        const d = el('dialog', { 'aria-label': title });
        d.append(
            el('div', { class: 'dlg-head' },
                el('h2', { text: title }),
                el('button', { type: 'button', class: 'btn ghost sm', 'aria-label': 'Fermer', text: '✕', onclick: () => d.close() })),
            el('div', { class: 'dlg-body' }, body)
        );
        d.addEventListener('close', () => d.remove());
        document.body.append(d);
        d.showModal();
        return d;
    };

    TS1.signOut = async () => {
        if (TS1.sb) {
            const { error } = await TS1.sb.auth.signOut();
            if (error) {
                TS1.toast('La déconnexion a échoué : ' + error.message, 'err');
                return;
            }
        }
        location.reload();
    };

    TS1.idleLogout = minutes => {
        let timer;
        const reset = () => {
            clearTimeout(timer);
            timer = setTimeout(() => TS1.signOut(), minutes * 60 * 1000);
        };
        ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach(ev =>
            window.addEventListener(ev, reset, { passive: true }));
        reset();
    };

    TS1.openPasswordDialog = () => {
        if (!TS1.sb) {
            TS1.toast('Le service de connexion est indisponible.', 'err');
            return;
        }
        const password = el('input', { type: 'password', autocomplete: 'new-password', minlength: '8', required: true });
        const confirm = el('input', { type: 'password', autocomplete: 'new-password', minlength: '8', required: true });
        const message = el('p', { class: 'msg', 'aria-live': 'polite' });
        const form = el('form', { class: 'stack' },
            field('Nouveau mot de passe (8 caractères minimum)', password),
            field('Confirmer le nouveau mot de passe', confirm),
            message,
            el('button', { type: 'submit', class: 'btn primary', text: 'Mettre à jour' })
        );
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (password.value.length < 8 || password.value !== confirm.value) {
                message.className = 'msg err';
                message.textContent = 'Vérifiez les deux mots de passe (8 caractères minimum).';
                return;
            }
            const button = form.querySelector('button[type="submit"]');
            button.disabled = true;
            const { error } = await TS1.sb.auth.updateUser({ password: password.value });
            button.disabled = false;
            if (error) {
                message.className = 'msg err';
                message.textContent = 'Mise à jour impossible : ' + error.message;
                return;
            }
            TS1.toast('Mot de passe mis à jour.', 'ok');
            form.closest('dialog').close();
        });
        TS1.dialog('Changer le mot de passe', form);
    };

    function loginCard(title, ...content) {
        return el('div', { class: 'auth-wrap' },
            el('div', { class: 'auth-card' },
                el('div', { class: 'brand' },
                    el('img', { src: 'logo-officiel.jpg', alt: '', width: '38', height: '38' }),
                    el('strong', { text: title })),
                ...content));
    }

    TS1.authGate = opts => {
        const root = opts.root;

        const showMessage = (message, type) => {
            const node = root.querySelector('[data-auth-message]');
            if (node) {
                node.className = 'msg ' + (type || '');
                node.textContent = message;
            }
        };

        const showLogin = () => {
            const msg = el('p', { class: 'msg', 'aria-live': 'polite', 'data-auth-message': '' });
            const email = el('input', { type: 'email', autocomplete: 'username', required: true, maxlength: 150 });
            const pass = el('input', { type: 'password', autocomplete: 'current-password', required: true, maxlength: 200 });
            const btn = el('button', { type: 'submit', class: 'btn primary', text: 'Se connecter' });
            const form = el('form', { class: 'stack' },
                field('Adresse e-mail', email),
                field('Mot de passe', pass),
                msg,
                btn
            );

            form.addEventListener('submit', async event => {
                event.preventDefault();
                if (!TS1.sb) {
                    showMessage('Connexion indisponible : vérifiez la configuration Supabase.', 'err');
                    return;
                }
                btn.disabled = true;
                btn.textContent = 'Connexion…';
                const { data, error } = await TS1.sb.auth.signInWithPassword({
                    email: email.value.trim(),
                    password: pass.value
                });
                if (error) {
                    btn.disabled = false;
                    btn.textContent = 'Se connecter';
                    showMessage('E-mail ou mot de passe incorrect.', 'err');
                    return;
                }
                await acceptSession(data.session);
            });

            root.replaceChildren(loginCard(opts.title || 'Connexion',
                opts.subtitle ? el('p', { class: 'dim', text: opts.subtitle }) : null,
                form,
                el('a', { href: 'index.html', text: '← Retour au site' })));
        };

        const acceptSession = async session => {
            if (!session || !session.user || !TS1.sb) {
                showLogin();
                return;
            }

            const { data, error } = await TS1.sb
                .from('profiles')
                .select('id,email,full_name,title,role,pole,active,admin_access,employee_registry_access,admin_chamber_access')
                .eq('id', session.user.id)
                .maybeSingle();

            const allowedRoles = opts.roles || ['direction'];
            if (error || !data || !data.active || !allowedRoles.includes(data.role) || (data.role === 'secretaire' && !data.admin_access && !data.employee_registry_access && !data.admin_chamber_access) || (data.role === 'vice_president' && !data.admin_chamber_access) || (opts.requireAdminAccess && !data.admin_access)) {
                await TS1.sb.auth.signOut();
                showLogin();
                const reason = error
                    ? 'Impossible de vérifier votre profil. Réessayez ou contactez la direction.'
                    : (data && data.role === 'secretaire' && !data.admin_access && !data.employee_registry_access && !data.admin_chamber_access ? 'Aucun accès secrétaire ne vous a été accordé.' : (data && data.role === 'vice_president' && !data.admin_chamber_access ? 'Aucun accès à la chambre administrative ne vous a été accordé.' : (opts.requireAdminAccess && data && !data.admin_access ? 'L’accès administrateur ne vous a pas été accordé par le CEO.' : 'Votre compte est inactif ou ne possède pas les droits nécessaires.')));
                showMessage(reason, 'err');
                return;
            }

            root.replaceChildren();
            opts.onReady({ profile: data, user: session.user });
        };

        if (!TS1.sb) {
            showLogin();
            showMessage('Le service de connexion est indisponible. Vérifiez config.js et la bibliothèque Supabase.', 'err');
            return;
        }

        root.replaceChildren(loginCard(opts.title || 'Connexion',
            el('p', { class: 'dim', text: 'Vérification de votre session…' })));

        TS1.sb.auth.getSession().then(({ data, error }) => {
            if (error) {
                showLogin();
                showMessage('Impossible de vérifier la session. Veuillez vous reconnecter.', 'err');
                return;
            }
            if (data.session) acceptSession(data.session);
            else showLogin();
        });
    };

    window.TS1 = TS1;
})();
