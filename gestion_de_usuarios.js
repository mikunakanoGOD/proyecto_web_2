function getUsers(){
        try { return JSON.parse(localStorage.getItem('users') || 'null') || []; } catch(e){ return []; }
      }
      function saveUsers(list){ localStorage.setItem('users', JSON.stringify(list)); }

      function escapeHtml(str){ return String(str||'').replace(/[&<>\"'`=\\/]/g, s=>({ '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;','\'':'&#39;','/':'\/' }[s]||s)); }

      function renderUsers(){
        const tbody = document.getElementById('usersTbody');
        const list = getUsers();
        tbody.innerHTML = '';
        if (!list || list.length === 0){
          tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No hay usuarios creados.</td></tr>';
          return;
        }
        list.forEach((u, idx)=>{
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${escapeHtml(u.username)}</td>
            <td>••••••••</td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-secondary btn-edit me-2" data-idx="${idx}"><i class="fas fa-edit"></i></button>
              <button class="btn btn-sm btn-outline-danger btn-delete" data-idx="${idx}"><i class="fas fa-trash"></i></button>
            </td>
          `;
          tbody.appendChild(tr);
        });

        // handlers
        tbody.querySelectorAll('.btn-delete').forEach(b=> b.addEventListener('click', ()=>{
          const idx = Number(b.getAttribute('data-idx'));
          const list = getUsers();
          const user = list[idx];
          if (!user) return;
          if (!confirm(`Eliminar usuario "${user.username}"?`)) return;
          list.splice(idx,1);
          saveUsers(list);
          // if deleted was currentUser, remove session
          if (localStorage.getItem('currentUser') === user.username){
            localStorage.removeItem('currentUser');
            const ua = document.getElementById('usersAlert');
            if (ua){ ua.classList.remove('d-none'); ua.textContent = 'La sesión del usuario eliminado fue cerrada.'; setTimeout(()=>ua.classList.add('d-none'),3000); }
          }
          renderUsers();
        }));

        tbody.querySelectorAll('.btn-edit').forEach(b=> b.addEventListener('click', ()=>{
          const idx = Number(b.getAttribute('data-idx'));
          const list = getUsers();
          const user = list[idx];
          if (!user) return;
          document.getElementById('editUserId').value = idx;
          document.getElementById('userName').value = user.username;
          document.getElementById('userPass').value = '';
          document.getElementById('userModalLabel').textContent = 'Editar usuario';
            document.getElementById('userFormAlert').classList.add('d-none');
          const modal = new bootstrap.Modal(document.getElementById('userModal'));
          modal.show();
        }));
      }

      document.addEventListener('DOMContentLoaded', ()=>{
        renderUsers();

        const userForm = document.getElementById('userForm');
        const userModalEl = document.getElementById('userModal');
        const userFormAlert = document.getElementById('userFormAlert');

        // New user button: reset form
        document.getElementById('btnNewUser').addEventListener('click', ()=>{
          document.getElementById('editUserId').value = '';
          userForm.reset();
          document.getElementById('userModalLabel').textContent = 'Nuevo usuario';
          userFormAlert.classList.add('d-none');
        });

        userForm.addEventListener('submit', e=>{
          e.preventDefault();
          userFormAlert.classList.add('d-none');
          const idxVal = document.getElementById('editUserId').value;
          const username = document.getElementById('userName').value.trim();
          const pass = document.getElementById('userPass').value;
          if (!username){ userFormAlert.textContent = 'El nombre de usuario es obligatorio.'; userFormAlert.classList.remove('d-none'); return; }

          let list = getUsers();
          // when creating new: ensure unique username
          if (idxVal === ''){
            if (list.find(u=>u.username === username)){ userFormAlert.textContent = 'El usuario ya existe.'; userFormAlert.classList.remove('d-none'); return; }
            list.push({ username, password: pass || '' });
            saveUsers(list);
            renderUsers();
          } else {
            const idx = Number(idxVal);
            if (isNaN(idx) || !list[idx]){ userFormAlert.textContent = 'Usuario inválido.'; userFormAlert.classList.remove('d-none'); return; }
            // check unique username if changed
            if (list.some((u,i)=> i!==idx && u.username === username)){ userFormAlert.textContent = 'Otro usuario ya tiene ese nombre.'; userFormAlert.classList.remove('d-none'); return; }
            const prev = list[idx].username;
            list[idx].username = username;
            if (pass) list[idx].password = pass;
            saveUsers(list);
            // update session if needed
            if (localStorage.getItem('currentUser') === prev){ localStorage.setItem('currentUser', username); }
            renderUsers();
          }

          const modal = bootstrap.Modal.getInstance(userModalEl) || new bootstrap.Modal(userModalEl);
          modal.hide();
        });
      });