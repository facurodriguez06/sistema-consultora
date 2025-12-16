// ReunionController - Controlador de Gestión de Reuniones (CU-006)
class ReunionController {
  constructor() {
    this.reuniones = StorageManager.getReuniones();
  }

  // Agendar reunión (Flujo Principal CU-006)
  crear(datos) {
    // Validaciones
    if (!datos.fechaHora || !datos.motivo) {
      return {
        success: false,
        mensaje: "Faltan datos requeridos (Fecha/Hora, Motivo)",
      };
    }

    // Validar que la fecha es futura
    if (!Validaciones.validarFechaFutura(datos.fechaHora)) {
      return {
        success: false,
        mensaje: "La fecha debe ser futura",
      };
    }

    // Crear reunión
    const nuevaReunion = new Reunion(
      StorageManager.generarId("REU"),
      datos.fechaHora,
      datos.lugar || "Por definir",
      datos.motivo
    );

    // Asociar con solicitud o proyecto
    if (datos.idSolicitud) {
      const solicitud = solicitudController.consultar(datos.idSolicitud);
      if (!solicitud) {
        return {
          success: false,
          mensaje: "Solicitud no encontrada",
        };
      }
      nuevaReunion.asociarSolicitud(datos.idSolicitud);
    }

    if (datos.idProyecto) {
      const proyecto = proyectoController.consultar(datos.idProyecto);
      if (!proyecto) {
        return {
          success: false,
          mensaje: "Proyecto no encontrado",
        };
      }
      nuevaReunion.asociarProyecto(datos.idProyecto);
    }

    // Agregar participantes
    if (datos.participantes && Array.isArray(datos.participantes)) {
      datos.participantes.forEach((idUsuario) => {
        nuevaReunion.agregarParticipante(idUsuario);
      });
    }

    // Agregar al usuario actual como participante
    const usuario = authController.getCurrentUser();
    if (usuario) {
      nuevaReunion.agregarParticipante(usuario.idUsuario);
    }

    // Guardar reunión
    this.reuniones.push(nuevaReunion);
    StorageManager.saveReuniones(this.reuniones);

    return {
      success: true,
      mensaje: "Reunión agendada correctamente",
      reunion: nuevaReunion,
    };
  }

  // Modificar reunión
  modificar(idReunion, datos) {
    const reunion = this.reuniones.find((r) => r.idReunion === idReunion);

    if (!reunion) {
      return {
        success: false,
        mensaje: "Reunión no encontrada",
      };
    }

    // Actualizar datos
    if (datos.fechaHora) {
      if (!Validaciones.validarFechaFutura(datos.fechaHora)) {
        return {
          success: false,
          mensaje: "La nueva fecha debe ser futura",
        };
      }
      reunion.fechaHora = datos.fechaHora;
    }

    if (datos.lugar) reunion.lugar = datos.lugar;
    if (datos.motivo) reunion.motivo = datos.motivo;

    StorageManager.saveReuniones(this.reuniones);

    return {
      success: true,
      mensaje: "Reunión modificada correctamente",
      reunion: reunion,
    };
  }

  // Eliminar reunión
  eliminar(idReunion) {
    const index = this.reuniones.findIndex((r) => r.idReunion === idReunion);

    if (index === -1) {
      return {
        success: false,
        mensaje: "Reunión no encontrada",
      };
    }

    this.reuniones.splice(index, 1);
    StorageManager.saveReuniones(this.reuniones);

    return {
      success: true,
      mensaje: "Reunión eliminada correctamente",
    };
  }

  // Agregar participante
  agregarParticipante(idReunion, idUsuario) {
    const reunion = this.reuniones.find((r) => r.idReunion === idReunion);

    if (!reunion) {
      return {
        success: false,
        mensaje: "Reunión no encontrada",
      };
    }

    if (reunion.agregarParticipante(idUsuario)) {
      StorageManager.saveReuniones(this.reuniones);

      return {
        success: true,
        mensaje: "Participante agregado correctamente",
      };
    }

    return {
      success: false,
      mensaje: "El usuario ya es participante",
    };
  }

  // Remover participante
  removerParticipante(idReunion, idUsuario) {
    const reunion = this.reuniones.find((r) => r.idReunion === idReunion);

    if (!reunion) {
      return {
        success: false,
        mensaje: "Reunión no encontrada",
      };
    }

    if (reunion.removerParticipante(idUsuario)) {
      StorageManager.saveReuniones(this.reuniones);

      return {
        success: true,
        mensaje: "Participante removido correctamente",
      };
    }

    return {
      success: false,
      mensaje: "El usuario no es participante",
    };
  }

  // Enviar recordatorio
  enviarRecordatorio(idReunion) {
    const reunion = this.reuniones.find((r) => r.idReunion === idReunion);

    if (!reunion) {
      return {
        success: false,
        mensaje: "Reunión no encontrada",
      };
    }

    const resultado = reunion.enviarRecordatorio();

    return {
      success: true,
      mensaje: resultado.mensaje,
      fechaEnvio: resultado.fechaEnvio,
    };
  }

  // Consultar reunión
  consultar(idReunion) {
    return this.reuniones.find((r) => r.idReunion === idReunion) || null;
  }

  // Listar reuniones
  listar(filtros = {}) {
    let resultado = [...this.reuniones];

    // Filtrar por participante
    const usuario = authController.getCurrentUser();
    if (usuario && !filtros.todos) {
      resultado = resultado.filter((r) =>
        r.participantes.includes(usuario.idUsuario)
      );
    }

    // Filtrar por solicitud
    if (filtros.idSolicitud) {
      resultado = resultado.filter(
        (r) => r.idSolicitud === filtros.idSolicitud
      );
    }

    // Filtrar por proyecto
    if (filtros.idProyecto) {
      resultado = resultado.filter((r) => r.idProyecto === filtros.idProyecto);
    }

    return resultado;
  }

  // Obtener reuniones próximas
  getProximas(dias = 7) {
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + dias * 24 * 60 * 60 * 1000);

    return this.reuniones.filter((r) => {
      const fecha = new Date(r.fechaHora);
      return fecha >= ahora && fecha <= limite;
    });
  }
}

// Instancia global
const reunionController = new ReunionController();
