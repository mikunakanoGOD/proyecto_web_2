// PROTECCIÓN
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        alert('Inicia sesión primero');
        window.location.href = 'dashboard.html';
    }
    document.getElementById('currentUserName').textContent = currentUser;

    document.getElementById('logoutLink').onclick = e => {
        e.preventDefault();
        if (confirm('¿Cerrar sesión?')) {
            localStorage.removeItem('currentUser');
            window.location.href = 'dashboard.html';
        }
    };

    const KEY = 'citas_clinica';

    function get() { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }

    function render() {
        const tbody = document.getElementById('citasBody');
        const citas = get();
        tbody.innerHTML = '';

        if (citas.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-5 text-muted">No hay consultas aún</td></tr>`;
            return;
        }

        citas.forEach((c, i) => {
            tbody.innerHTML += `
                <tr>
                    <td>${c.hora}</td>
                    <td><strong>${c.paciente}</strong></td>
                    <td>${c.servicio}</td>
                    <td><span class="badge badge-${c.estado}">${c.estado === 'a-tiempo' ? 'A tiempo' : 
                        c.estado.charAt(0).toUpperCase() + c.estado.slice(1)}</span></td>
                    <td class="text-center">
                        <button class="btn btn-sm btn-outline-danger" onclick="eliminar(${i})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    }

    window.eliminar = i => {
        if (confirm('¿Eliminar?')) {
            let c = get();
            c.splice(i,1);
            save(c);
            render();
        }
    };

    // GUARDAR NUEVA
    document.getElementById('formCita').onsubmit = e => {
        e.preventDefault();
        const cita = {
            hora: document.getElementById('hora').value,
            paciente: document.getElementById('paciente').value.trim(),
            servicio: document.getElementById('servicio').value.trim(),
            estado: document.getElementById('estado').value
        };

        let citas = get();
        citas.push(cita);
        save(citas);
        render();

        bootstrap.Modal.getInstance(document.getElementById('nuevaCitaModal')).hide();
        e.target.reset();

        alert(`Consulta de ${cita.paciente} agregada`);
    };

    // Datos de ejemplo solo la primera vez
    if (get().length === 0) {
        save([
            {hora:"09:00", paciente:"María López", servicio:"Limpieza", estado:"confirmada"},
            {hora:"10:30", paciente:"Carlos Pérez", servicio:"Consulta", estado:"pendiente"},
            {hora:"12:00", paciente:"Ana Gómez", servicio:"Endodoncia", estado:"retrasada"}
        ]);
    }

    render();