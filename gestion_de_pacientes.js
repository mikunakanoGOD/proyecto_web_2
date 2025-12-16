// LocalStorage helpers for patients
        function getPatients() {
        try { return JSON.parse(localStorage.getItem('patients') || 'null') || []; } catch (e) { return []; }
        }
        function savePatients(list) { localStorage.setItem('patients', JSON.stringify(list)); }

      // Seed sample patients if none
        (function seedPatients(){
        const existing = getPatients();
        if (!existing || existing.length === 0) {
            const sample = [
            { id: Date.now()+1, name: 'María López', age: 34, phone: '71234567', problems: ['Caries','Ortodoncia'] },
            { id: Date.now()+2, name: 'Carlos Pérez', age: 45, phone: '79876543', problems: ['Periodontitis'] }
            ];
            savePatients(sample);
        }
        })();

        function escapeHtml(str){ return String(str).replace(/[&<>\"'`=\\/]/g, s=>({ '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;','\'':'&#39;','/':'\/' }[s]||s)); }

        function renderPatientsTable(){
        const tbody = document.getElementById('patientsTbody');
        const list = getPatients();
        tbody.innerHTML = '';
        if (!list || list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay pacientes registrados.</td></tr>';
            return;
        }
        list.forEach(p => {
            const tr = document.createElement('tr');
            const probs = (p.problems || []).map(x => `<span class="badge bg-secondary me-1">${escapeHtml(x)}</span>`).join(' ');
            tr.innerHTML = `
            <td>${escapeHtml(p.name)}</td>
            <td class="text-center">${p.age || ''}</td>
            <td>${escapeHtml(p.phone || '')}</td>
            <td>${probs}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-secondary btn-edit me-2" data-id="${p.id}"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${p.id}"><i class="fas fa-trash"></i></button>
            </td>
            `;
            tbody.appendChild(tr);
        });

        // attach handlers
        tbody.querySelectorAll('.btn-delete').forEach(b => b.addEventListener('click', ()=>{
            const id = Number(b.getAttribute('data-id'));
            if (!confirm('Eliminar paciente?')) return;
            let list = getPatients();
            list = list.filter(x=>x.id !== id);
            savePatients(list);
            renderPatientsTable();
        }));

        tbody.querySelectorAll('.btn-edit').forEach(b => b.addEventListener('click', ()=>{
            const id = Number(b.getAttribute('data-id'));
            const list = getPatients();
            const p = list.find(x=>x.id===id);
            if (!p) return;
          // populate form
            document.getElementById('patientId').value = p.id;
            document.getElementById('patientName').value = p.name;
            document.getElementById('patientAge').value = p.age || '';
            document.getElementById('patientPhone').value = p.phone || '';
          // problems
            ['Caries','Gingivitis','Periodontitis','Endodoncia','Ortodoncia','Perdida dental'].forEach(lbl=>{
            const el = document.querySelector(`input.form-check-input[value="${lbl}"]`);
            if (el) el.checked = (p.problems||[]).includes(lbl);
            });
            const modal = new bootstrap.Modal(document.getElementById('patientModal'));
            document.getElementById('patientModalLabel').textContent = 'Editar paciente';
            modal.show();
        }));
        }

        document.addEventListener('DOMContentLoaded', ()=>{
        renderPatientsTable();

        const patientForm = document.getElementById('patientForm');
        const patientModalEl = document.getElementById('patientModal');
        const patientFormAlert = document.getElementById('patientFormAlert');

        patientForm.addEventListener('submit', e=>{
            e.preventDefault();
            patientFormAlert.classList.add('d-none');
            const idVal = document.getElementById('patientId').value;
            const name = document.getElementById('patientName').value.trim();
            const age = parseInt(document.getElementById('patientAge').value) || null;
            const phone = document.getElementById('patientPhone').value.trim();
            if (!name) {
            patientFormAlert.textContent = 'El nombre es obligatorio.';
            patientFormAlert.classList.remove('d-none');
            return;
            }
            const problems = Array.from(document.querySelectorAll('input.form-check-input')).filter(i=>i.checked).map(i=>i.value);

            let list = getPatients();
            if (idVal) {
            const id = Number(idVal);
            list = list.map(p=> p.id === id ? { ...p, name, age, phone, problems } : p);
            } else {
            const newItem = { id: Date.now(), name, age, phone, problems };
            list.push(newItem);
            }
            savePatients(list);
            renderPatientsTable();
          // close modal
            const modal = bootstrap.Modal.getInstance(patientModalEl) || new bootstrap.Modal(patientModalEl);
            modal.hide();
            patientForm.reset();
            document.getElementById('patientId').value = '';
            document.getElementById('patientModalLabel').textContent = 'Nuevo paciente';
        });

        // When opening modal for new patient, ensure form is clean
        document.getElementById('btnNewPatient').addEventListener('click', ()=>{
            document.getElementById('patientForm').reset();
            document.getElementById('patientId').value = '';
            document.getElementById('patientModalLabel').textContent = 'Nuevo paciente';
            patientFormAlert.classList.add('d-none');
        });
        });