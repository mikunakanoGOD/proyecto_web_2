function getUsers() {
                try {
                    return JSON.parse(localStorage.getItem('users') || 'null') || [];
                } catch (e) {
                    return [];
                }
            }
            function saveUsers(users) {
                localStorage.setItem('users', JSON.stringify(users));
            }

            // Seed default admin if none
            (function seedAdmin(){
                const users = getUsers();
                if (!users.find(u => u.username === 'admin')) {
                    users.push({ username: 'admin', password: 'admin' });
                    saveUsers(users);
                }
            })();

            // Initialize chart
            const ctx = document.getElementById('chartPatients').getContext('2d');
            const chartPatients = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
                    datasets: [{
                        label: 'Pacientes',
                        data: [80,95,110,120,130,140,150,160,155,170,180,190],
                        borderColor: '#0d6efd',
                        backgroundColor: 'rgba(13,110,253,0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: false,
                    animation: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                }
            });

            // Navbar scroll effect
            window.addEventListener('scroll', () => {
                const navbar = document.querySelector('.navbar');
                if (window.scrollY > 50) {
                    navbar.style.background = 'rgba(0, 0, 0, 0.85)';
                } else {
                    navbar.style.background = 'rgba(0, 0, 0, 0.5)';
                }
            });

            // App logic: login, user creation and session
            document.addEventListener('DOMContentLoaded', () => {
                const newUserForm = document.getElementById('newUserForm');
                const newUserModalEl = document.getElementById('newUserModal');
                const newUserAlert = document.getElementById('newUserAlert');
                const activityList = document.querySelector('.card ul.list-unstyled');

                const loginForm = document.getElementById('loginForm');
                const loginModalEl = document.getElementById('loginModal');
                const loginAlert = document.getElementById('loginAlert');

                const loginModal = new bootstrap.Modal(loginModalEl, { backdrop: 'static', keyboard: false });

                function updateNavUser() {
                    const current = localStorage.getItem('currentUser');
                    const nav = document.querySelector('.navbar .navbar-nav');
                    let li = document.getElementById('navUserLi');
                    if (!li) {
                        li = document.createElement('li');
                        li.className = 'nav-item';
                        li.id = 'navUserLi';
                        nav.appendChild(li);
                    }
                    if (current) {
                        li.innerHTML = `<a class="nav-link" href="#">Hola, ${escapeHtml(current)} (<span id="logoutLink" style="cursor:pointer; text-decoration:underline;">cerrar sesión</span>)</a>`;
                        document.getElementById('logoutLink').addEventListener('click', () => {
                            localStorage.removeItem('currentUser');
                            // show login again
                            loginModal.show();
                        });
                    } else {
                        li.innerHTML = '';
                    }
                }

                // Show login if not authenticated
                if (!localStorage.getItem('currentUser')) {
                    loginModal.show();
                } else {
                    updateNavUser();
                }

                // Login submit
                loginForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    loginAlert.classList.add('d-none');
                    const user = document.getElementById('loginUser').value.trim();
                    const pass = document.getElementById('loginPass').value.trim();
                    if (!user || !pass) {
                        loginAlert.textContent = 'Ingrese usuario y contraseña.';
                        loginAlert.classList.remove('d-none');
                        return;
                    }
                    const users = getUsers();
                    const found = users.find(u => u.username === user && u.password === pass);
                    if (found) {
                        localStorage.setItem('currentUser', user);
                        updateNavUser();
                        loginModal.hide();
                        // clear login form
                        loginForm.reset();
                    } else {
                        loginAlert.textContent = 'Credenciales incorrectas.';
                        loginAlert.classList.remove('d-none');
                    }
                });

                // New user submit - persist to localStorage
                newUserForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    newUserAlert.classList.add('d-none');
                    const name = document.getElementById('newUserName').value.trim();
                    const pass = document.getElementById('newUserPass').value.trim();
                    if (!name || !pass) {
                        newUserAlert.textContent = 'Por favor complete ambos campos.';
                        newUserAlert.classList.remove('d-none');
                        return;
                    }
                    const users = getUsers();
                    if (users.find(u => u.username === name)) {
                        newUserAlert.textContent = 'El nombre de usuario ya existe.';
                        newUserAlert.classList.remove('d-none');
                        return;
                    }
                    users.push({ username: name, password: pass });
                    saveUsers(users);

                    if (activityList) {
                        const li = document.createElement('li');
                        li.className = 'mb-2';
                        li.innerHTML = `<i class="fas fa-user-plus text-primary me-2"></i> Usuario <strong>${escapeHtml(name)}</strong> creado`;
                        activityList.prepend(li);
                    }
                    const modalInstance = bootstrap.Modal.getInstance(newUserModalEl) || new bootstrap.Modal(newUserModalEl);
                    modalInstance.hide();
                    newUserForm.reset();
                });

                // Manage users: populate table and handle deletions
                const manageModalEl = document.getElementById('manageUsersModal');
                const usersTbody = document.getElementById('usersTbody');
                const manageUsersAlert = document.getElementById('manageUsersAlert');

                function renderUsersTable() {
                    const users = getUsers();
                    usersTbody.innerHTML = '';
                    if (!users || users.length === 0) {
                        usersTbody.innerHTML = '<tr><td colspan="2" class="text-center text-muted">No hay usuarios guardados.</td></tr>';
                        return;
                    }
                    users.forEach(u => {
                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td>${escapeHtml(u.username)}</td>
                            <td class="text-center">
                                <button class="btn btn-sm btn-danger btn-delete-user" data-username="${escapeHtml(u.username)}">
                                    <i class="fas fa-trash-alt me-1"></i>Eliminar
                                </button>
                            </td>
                        `;
                        usersTbody.appendChild(tr);
                    });

                    // attach handlers
                    usersTbody.querySelectorAll('.btn-delete-user').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const username = btn.getAttribute('data-username');
                            if (!confirm(`Eliminar usuario "${username}"? Esta acción no se puede deshacer.`)) return;
                            let users = getUsers();
                            users = users.filter(x => x.username !== username);
                            saveUsers(users);

                            // if deleted user is the current session, log out
                            if (localStorage.getItem('currentUser') === username) {
                                localStorage.removeItem('currentUser');
                                updateNavUser();
                                loginModal.show();
                            }

                            renderUsersTable();

                            if (manageUsersAlert) {
                                manageUsersAlert.classList.remove('d-none');
                                manageUsersAlert.textContent = `Usuario "${username}" eliminado.`;
                                setTimeout(() => manageUsersAlert.classList.add('d-none'), 2500);
                            }
                        });
                    });
                }

                if (manageModalEl) {
                    manageModalEl.addEventListener('show.bs.modal', () => {
                        if (manageUsersAlert) manageUsersAlert.classList.add('d-none');
                        renderUsersTable();
                    });
                }

                function escapeHtml(str) {
                    return str.replace(/[&<>\"'`=\/]/g, function (s) {
                        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '\/' }[s]) || s;
                    });
                }
            });