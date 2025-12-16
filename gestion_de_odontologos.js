// ====== TODO CORREGIDO: ahora SÍ guarda y muestra correctamente ======
let odontologos = JSON.parse(localStorage.getItem('odontologos')) || [];

const lista = document.getElementById('listaOdontologos');
const modal = new bootstrap.Modal('#modalOdontologo');
const btnGuardar = document.getElementById('btnGuardar');

function renderizar() {
  lista.innerHTML = '';
  if (odontologos.length === 0) {
    lista.innerHTML = `<div class="col-12"><div class="alert alert-info text-center">No hay odontólogos registrados aún.</div></div>`;
    return;
  }

  odontologos.forEach((o, i) => {
    lista.innerHTML += `
      <div class="col-12 col-md-6 col-lg-4 d-flex justify-content-center mb-4">
        <div class="service-card">
          <div class="card-body">
            <i class="bi bi-person-circle service-icon"></i>
            <h3>${o.nombre}</h3>
            <p><strong>Especialidad:</strong> <span style="color:#f39c12;font-weight:600;">${o.especialidad}</span></p>
            <p><strong>Experiencia:</strong> ${o.experiencia} años</p>
            <p><strong>Edad:</strong> ${o.edad} años</p>
            <div class="mt-auto pt-3">
              <button class="btn btn-outline-primary btn-sm me-2" onclick="editar(${i})">Editar</button>
              <button class="btn btn-outline-danger btn-sm" onclick="eliminar(${i})">Eliminar</button>
            </div>
          </div>
        </div>
      </div>`;
  });
}

btnGuardar.onclick = () => {
  const id = document.getElementById('idOdontologo').value;
  const nombre = document.getElementById('nombre').value.trim();
  const especialidad = document.getElementById('especialidad').value;
  const experiencia = +document.getElementById('experiencia').value;
  // + convierte a número
  const edad = +document.getElementById('edad').value;

  if (!nombre || !especialidad || !experiencia || !edad) {
    alert('Completa todos los campos');
    return;
  }

  const odontologo = { nombre, especialidad, experiencia, edad };

  if (id === '') {
    odontologos.push(odontologo);
  } else {
    odontologos[id] = odontologo;
  }

  localStorage.setItem('odontologos', JSON.stringify(odontologos));
  document.getElementById('formOdontologo').reset();
  document.getElementById('idOdontologo').value = '';
  document.getElementById('modalLabel').textContent = 'Agregar Odontólogo';
  modal.hide();
  renderizar();          // ¡AHORA SÍ LLAMA A LA FUNCIÓN CORRECTA!
};

window.editar = (i) => {
  const o = odontologos[i];
  document.getElementById('idOdontologo').value = i;
  document.getElementById('nombre').value = o.nombre;
  document.getElementById('especialidad').value = o.especialidad;
  document.getElementById('experiencia').value = o.experiencia;
  document.getElementById('edad').value = o.edad;
  document.getElementById('modalLabel').textContent = 'Editar Odontólogo';
  modal.show();
};

window.eliminar = (i) => {
  if (confirm('¿Eliminar este odontólogo?')) {
    odontologos.splice(i, 1);
    localStorage.setItem('odontologos', JSON.stringify(odontologos));
    renderizar();
  }
};

// Navbar efecto al scroll
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
        navbar.style.background = 'rgba(0, 0, 0, 0.85)';
        } else {
        navbar.style.background = 'rgba(0, 0, 0, 0.5)';
        }
    });

// Carga inicial
renderizar();