// Utils - Funciones de utilidad general
class Utils {
  // Formatear fecha para mostrar
  static formatearFecha(fechaISO) {
    if (!fechaISO) return "-";
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString("es-AR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }

  // Formatear fecha y hora
  static formatearFechaHora(fechaISO) {
    if (!fechaISO) return "-";
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString("es-AR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Formatear moneda
  static formatearMoneda(monto) {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(monto);
  }

  // Obtener badge de estado
  static getBadgeEstado(estado) {
    const badges = {
      // Solicitudes
      NUEVA: "badge bg-primary",
      EN_EVALUACION: "badge bg-warning",
      APROBADA: "badge bg-success",
      RECHAZADA: "badge bg-danger",
      EN_PROGRESO: "badge bg-info",
      COMPLETADA: "badge bg-success",
      CANCELADA: "badge bg-secondary",

      // Proyectos
      PLANIFICADO: "badge bg-info",
      EN_EJECUCION: "badge bg-primary",
      FINALIZADO: "badge bg-success",

      // Tareas
      PENDIENTE: "badge bg-secondary",
      BLOQUEADA: "badge bg-danger",

      // Facturas
      PAGADA: "badge bg-success",
      VENCIDA: "badge bg-danger",
      ANULADA: "badge bg-dark",

      // Convenios
      BORRADOR: "badge bg-secondary",
      EN_REVISION: "badge bg-warning",
      APROBADO: "badge bg-success",
      ACTIVO: "badge bg-primary",
      FINALIZADO: "badge bg-dark",
    };

    return badges[estado] || "badge bg-secondary";
  }

  // Obtener texto de estado formateado
  static getTextoEstado(estado) {
    return estado.replace(/_/g, " ");
  }

  // Mostrar notificación
  static mostrarNotificacion(mensaje, tipo = "success") {
    const toast = document.createElement("div");
    toast.className = `alert alert-${tipo} position-fixed top-0 end-0 m-3 fade show`;
    toast.style.zIndex = "9999";
    toast.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-${
                  tipo === "success"
                    ? "check-circle"
                    : tipo === "danger"
                    ? "exclamation-circle"
                    : "info-circle"
                } me-2"></i>
                <span>${mensaje}</span>
                <button type="button" class="btn-close ms-auto" data-bs-dismiss="alert"></button>
            </div>
        `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 150);
    }, 3000);
  }

  // Confirmar acción
  static confirmarAccion(mensaje) {
    return confirm(mensaje);
  }

  // Mostrar modal
  static mostrarModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      const bsModal = new bootstrap.Modal(modal);
      bsModal.show();
    }
  }

  // Ocultar modal
  static ocultarModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      const bsModal = bootstrap.Modal.getInstance(modal);
      if (bsModal) {
        bsModal.hide();
      }
    }
  }

  // Calcular diferencia de días
  static calcularDiferenciaDias(fecha1, fecha2) {
    const d1 = new Date(fecha1);
    const d2 = new Date(fecha2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Obtener nombre de usuario por ID
  static getNombreUsuario(idUsuario) {
    const usuarios = StorageManager.getUsuarios();
    const usuario = usuarios.find((u) => u.idUsuario === idUsuario);
    return usuario ? usuario.nombreUsuario : "Desconocido";
  }

  // Obtener nombre de cliente por ID
  static getNombreCliente(idCliente) {
    const clientes = StorageManager.getClientes();
    const cliente = clientes.find((c) => c.idCliente === idCliente);
    return cliente ? cliente.razonSocial : "Desconocido";
  }

  // Generar opciones de select para usuarios
  static generarOpcionesUsuarios(rol = null) {
    const usuarios = StorageManager.getUsuarios();
    const filtrados = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;
    return filtrados
      .map(
        (u) => `
            <option value="${u.idUsuario}">${u.nombreUsuario} (${u.email})</option>
        `
      )
      .join("");
  }

  // Generar opciones de select para clientes
  static generarOpcionesClientes() {
    const clientes = StorageManager.getClientes();
    return clientes
      .map(
        (c) => `
            <option value="${c.idCliente}">${c.razonSocial}</option>
        `
      )
      .join("");
  }

  // Limpiar formulario
  static limpiarFormulario(formId) {
    const form = document.getElementById(formId);
    if (form) {
      form.reset();
      Validaciones.limpiarErroresFormulario(formId);
    }
  }

  // Descargar como JSON
  static descargarJSON(data, filename) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Escapar HTML
  static escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
}
