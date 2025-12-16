document.getElementById("btnSubmitAll").addEventListener("click", function () {

        const formCliente = document.getElementById("formCliente");
        const formCita = document.getElementById("formCita");

        // Validación
        if (!formCliente.checkValidity()) { formCliente.reportValidity(); return; }
        if (!formCita.checkValidity()) { formCita.reportValidity(); return; }

        // Datos del cliente
        const nombre = document.getElementById("cliNombre").value;
        const correo = document.getElementById("cliCorreo").value;

        document.getElementById("clienteMensaje").innerText =
            `El cliente ${nombre} fue registrado con el correo ${correo}.`;

        document.getElementById("cardCliente").style.display = "block";

        // Datos de la cita
        const pac = document.getElementById("citPaciente").value;
        const esp = document.getElementById("citEspecialidad").value;
        const fecha = document.getElementById("citFecha").value;
        const hora = document.getElementById("citHora").value;

        document.getElementById("citaMensaje").innerHTML =
            `Cita registrada para <strong>${pac}</strong> en <strong>${esp}</strong><br>
            Fecha: <strong>${fecha}</strong>, Hora: <strong>${hora}</strong>.`;

        document.getElementById("cardCita").style.display = "block";

        formCliente.reset();
        formCita.reset();});



    // Navbar efecto al scroll
    window.addEventListener('scroll', () => {
      const navbar = document.querySelector('.navbar');
      if (window.scrollY > 50) {
        navbar.style.background = 'rgba(0, 0, 0, 0.85)';
      } else {
        navbar.style.background = 'rgba(0, 0, 0, 0.5)';
      }
    });