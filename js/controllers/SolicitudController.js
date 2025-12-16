// SolicitudController - Controlador de Gestión de Solicitudes de Servicio (CU-002)
class SolicitudController {
  constructor() {
    this.solicitudes = StorageManager.getSolicitudes();
  }

  // Crear solicitud (Flujo Principal CU-002)
  // Implementa el diagrama de secuencia "Crear Solicitud de Servicio"
  crear(datos) {
    // Precondición: Usuario autenticado como Solicitante
    const usuario = authController.getCurrentUser();
    if (!usuario || usuario.rol !== Rol.SOLICITANTE) {
      return {
        success: false,
        mensaje: "Solo los solicitantes pueden crear solicitudes",
      };
    }

    // Validaciones
    if (!datos.descripcion || !datos.idCliente) {
      return {
        success: false,
        mensaje: "Faltan datos requeridos (Descripción, Cliente)",
      };
    }

    // Verificar que el cliente existe
    const cliente = clienteController.consultar(datos.idCliente);
    if (!cliente) {
      return {
        success: false,
        mensaje: "Cliente no encontrado",
      };
    }

    // Crear solicitud según diagrama de secuencia
    const nuevaSolicitud = new SolicitudServicio(
      StorageManager.generarId("SOL"),
      datos.descripcion,
      datos.idCliente,
      usuario.idSolicitante
    );

    // Guardar
    this.solicitudes.push(nuevaSolicitud);
    StorageManager.savesolicitudes(this.solicitudes);

    // Enviar notificación (simulado)
    console.log(
      `Notificación enviada: Nueva solicitud creada #${nuevaSolicitud.idSolicitud}`
    );

    // Poscondición: Solicitud creada en estado NUEVA
    return {
      success: true,
      mensaje: "Solicitud creada correctamente",
      solicitud: nuevaSolicitud,
    };
  }

  // Modificar solicitud
  modificar(idSolicitud, datos) {
    const solicitud = this.solicitudes.find(
      (s) => s.idSolicitud === idSolicitud
    );

    if (!solicitud) {
      return {
        success: false,
        mensaje: "Solicitud no encontrada",
      };
    }

    // Solo se puede modificar si está en estado NUEVA o EN_EVALUACION
    if (
      ![EstadoSolicitud.NUEVA, EstadoSolicitud.EN_EVALUACION].includes(
        solicitud.estado
      )
    ) {
      return {
        success: false,
        mensaje: `No se puede modificar una solicitud en estado ${solicitud.estado}`,
      };
    }

    // Verificar permisos
    const usuario = authController.getCurrentUser();
    if (
      usuario.rol === Rol.SOLICITANTE &&
      solicitud.idSolicitante !== usuario.idSolicitante
    ) {
      return {
        success: false,
        mensaje: "No tiene permisos para modificar esta solicitud",
      };
    }

    // Actualizar datos
    if (datos.descripcion) solicitud.descripcion = datos.descripcion;

    StorageManager.saveSolicitudes(this.solicitudes);

    return {
      success: true,
      mensaje: "Solicitud modificada correctamente",
      solicitud: solicitud,
    };
  }

  // Eliminar solicitud
  eliminar(idSolicitud) {
    const solicitud = this.solicitudes.find(
      (s) => s.idSolicitud === idSolicitud
    );

    if (!solicitud) {
      return {
        success: false,
        mensaje: "Solicitud no encontrada",
      };
    }

    // Solo se puede eliminar si está en estado NUEVA o RECHAZADA
    if (
      ![EstadoSolicitud.NUEVA, EstadoSolicitud.RECHAZADA].includes(
        solicitud.estado
      )
    ) {
      return {
        success: false,
        mensaje: `No se puede eliminar una solicitud en estado ${solicitud.estado}`,
      };
    }

    const index = this.solicitudes.findIndex(
      (s) => s.idSolicitud === idSolicitud
    );
    this.solicitudes.splice(index, 1);
    StorageManager.saveSolicitudes(this.solicitudes);

    return {
      success: true,
      mensaje: "Solicitud eliminada correctamente",
    };
  }

  // Consultar solicitud
  consultar(idSolicitud) {
    return this.solicitudes.find((s) => s.idSolicitud === idSolicitud) || null;
  }

  // Listar solicitudes (con filtros opcionales)
  listar(filtros = {}) {
    let resultado = [...this.solicitudes];

    // Filtrar por usuario si es solicitante
    const usuario = authController.getCurrentUser();
    if (usuario && usuario.rol === Rol.SOLICITANTE) {
      resultado = resultado.filter(
        (s) => s.idSolicitante === usuario.idSolicitante
      );
    }

    // Aplicar filtros adicionales
    if (filtros.estado) {
      resultado = resultado.filter((s) => s.estado === filtros.estado);
    }

    if (filtros.idCliente) {
      resultado = resultado.filter((s) => s.idCliente === filtros.idCliente);
    }

    return resultado;
  }

  // Cambiar estado de solicitud (Transiciones según DTE)
  cambiarEstado(idSolicitud, nuevoEstado) {
    const solicitud = this.solicitudes.find(
      (s) => s.idSolicitud === idSolicitud
    );

    if (!solicitud) {
      return {
        success: false,
        mensaje: "Solicitud no encontrada",
      };
    }

    // Solo consultores y admins pueden cambiar estados
    const usuario = authController.getCurrentUser();
    if (![Rol.CONSULTOR, Rol.ADMINISTRADOR].includes(usuario.rol)) {
      return {
        success: false,
        mensaje: "No tiene permisos para cambiar el estado de una solicitud",
      };
    }

    // Intentar cambiar estado (validación en el modelo)
    if (solicitud.modificarEstado(nuevoEstado)) {
      StorageManager.saveSolicitudes(this.solicitudes);

      return {
        success: true,
        mensaje: `Estado cambiado a ${nuevoEstado}`,
        solicitud: solicitud,
      };
    }

    return {
      success: false,
      mensaje: `Transición inválida de ${solicitud.estado} a ${nuevoEstado}`,
    };
  }

  // Evaluar solicitud (pasar a EN_EVALUACION)
  evaluar(idSolicitud) {
    return this.cambiarEstado(idSolicitud, EstadoSolicitud.EN_EVALUACION);
  }

  // Aprobar solicitud
  aprobar(idSolicitud) {
    return this.cambiarEstado(idSolicitud, EstadoSolicitud.APROBADA);
  }

  // Rechazar solicitud
  rechazar(idSolicitud) {
    return this.cambiarEstado(idSolicitud, EstadoSolicitud.RECHAZADA);
  }

  // Cancelar solicitud
  cancelar(idSolicitud) {
    return this.cambiarEstado(idSolicitud, EstadoSolicitud.CANCELADA);
  }
}

// Instancia global
const solicitudController = new SolicitudController();
