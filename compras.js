let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    function actualizarContador() {
      const total = carrito.reduce((s, i) => s + i.cantidad, 0);
      document.getElementById('contador-carrito').textContent = total || '0';
    }

    function renderizarCarrito() {
      const c = document.getElementById('items-carrito');
      if (carrito.length === 0) {
        c.innerHTML = '<p class="text-center text-muted">Tu carrito está vacío</p>';
        document.getElementById('total-carrito').textContent = '0 Bs';
        return;
      }
      c.innerHTML = '';
      let total = 0;
      carrito.forEach((item, i) => {
        total += item.precio * item.cantidad;
        const div = document.createElement('div');
        div.className = 'd-flex justify-content-between align-items-center border-bottom pb-3 mb-3';
        div.innerHTML = `
          <div><strong>${item.nombre}</strong><br><small class="text-muted">${item.precio.toLocaleString()} c/u</small></div>
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-outline-secondary restar" data-index="${i}">-</button>
            <span class="fw-bold">${item.cantidad}</span>
            <button class="btn btn-sm btn-outline-secondary sumar" data-index="${i}">+</button>
            <button class="btn btn-sm btn-danger eliminar" data-index="${i}">×</button>
          </div>
        `;
        c.appendChild(div);
      });
      document.getElementById('total-carrito').textContent = 'Bs' + total.toLocaleString();
    }

    document.querySelectorAll('.agregar-carrito').forEach(b => b.addEventListener('click', () => {
      const item = {id: b.dataset.id, nombre: b.dataset.nombre, precio: +b.dataset.precio, cantidad: 1};
      const existe = carrito.find(x => x.id === item.id);
      if (existe) existe.cantidad++; else carrito.push(item);
      localStorage.setItem('carrito', JSON.stringify(carrito));
      actualizarContador(); renderizarCarrito();
      b.innerHTML = '¡Agregado!';
      setTimeout(() => b.innerHTML = 'Agregar al carrito', 1500);
    }));

    document.getElementById('items-carrito').addEventListener('click', e => {
      const i = e.target.dataset.index;
      if (!i) return;
      if (e.target.classList.contains('sumar')) carrito[i].cantidad++;
      if (e.target.classList.contains('restar') && carrito[i].cantidad > 1) carrito[i].cantidad--;
      if (e.target.classList.contains('eliminar')) carrito.splice(i, 1);
      localStorage.setItem('carrito', JSON.stringify(carrito));
      actualizarContador(); renderizarCarrito();
    });

    document.getElementById('btn-finalizar').addEventListener('click', () => {
      if (carrito.length === 0) return alert('El碑 carrito está vacío');
      alert('¡Compra realizada con éxito en Cuspide!');
      carrito = []; localStorage.removeItem('carrito');
      actualizarContador(); renderizarCarrito();
      bootstrap.Offcanvas.getInstance(document.getElementById('carrito')).hide();
    });

    actualizarContador(); renderizarCarrito();