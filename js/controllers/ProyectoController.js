// ProyectoController - Controlador de Gestión de Proyectos (CU-004)
class ProyectoController {
  constructor() {
    this.proyectos = StorageManager.getProyectos();
  }

  // Crear proyecto desde solicitud aprobada (Flujo Principal CU-004)
  crear(datos) {
    // Validaciones
    if (!datos.nombreProyecto || !datos.idSolicitudOrigen) {
      return {
        success: false,
        mensaje:
          "Faltan datos requeridos (Nombre del Proyecto, Solicitud de Origen)",
      };
    }

    // Verificar que la solicitud existe y está aprobada
    const solicitud = solicitudController.consultar(datos.idSolicitudOrigen);
    if (!solicitud) {
      return {
        success: false,
        mensaje: "Solicitud de origen no encontrada",
      };
    }

    if (solicitud.estado !== EstadoSolicitud.APROBADA) {
      return {
        success: false,
        mensaje: "Solo se pueden crear proyectos desde solicitudes aprobadas",
      };
    }

    // Verificar que la solicitud no tenga ya un proyecto asignado
    if (solicitud.proyectoAsignado) {
      return {
        success: false,
        mensaje: "La solicitud ya tiene un proyecto asignado",
      };
    }

    // Crear proyecto
    const nuevoProyecto = new Proyecto(
      StorageManager.generarId("PRY"),
      datos.nombreProyecto,
      datos.descripcion || solicitud.descripcion,
      datos.idSolicitudOrigen
    );

    if (datos.fechaFinEstimada) {
      nuevoProyecto.fechaFinEstimada = datos.fechaFinEstimada;
    }

    // Guardar proyecto
    this.proyectos.push(nuevoProyecto);
    StorageManager.saveProyectos(this.proyectos);

    // Asignar proyecto a la solicitud y cambiar su estado
    solicitud.asignarProyecto(nuevoProyecto.idProyecto);
    StorageManager.saveSolicitudes(solicitudController.solicitudes);

    return {
      success: true,
      mensaje: "Proyecto creado correctamente",
      proyecto: nuevoProyecto,
    };
  }

  // Modificar proyecto
  modificar(idProyecto, datos) {
    const proyecto = this.proyectos.find((p) => p.idProyecto === idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    // Actualizar datos
    if (datos.nombreProyecto) proyecto.nombreProyecto = datos.nombreProyecto;
    if (datos.descripcion) proyecto.descripcion = datos.descripcion;
    if (datos.fechaFinEstimada)
      proyecto.fechaFinEstimada = datos.fechaFinEstimada;

    StorageManager.saveProyectos(this.proyectos);

    return {
      success: true,
      mensaje: "Proyecto modificado correctamente",
      proyecto: proyecto,
    };
  }

  // Eliminar proyecto
  eliminar(idProyecto) {
    const proyecto = this.proyectos.find((p) => p.idProyecto === idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    // Solo se puede eliminar si está en estado PLANIFICADO
    if (proyecto.estado !== EstadoProyecto.PLANIFICADO) {
      return {
        success: false,
        mensaje: `No se puede eliminar un proyecto en estado ${proyecto.estado}`,
      };
    }

    const index = this.proyectos.findIndex((p) => p.idProyecto === idProyecto);
    this.proyectos.splice(index, 1);
    StorageManager.saveProyectos(this.proyectos);

    return {
      success: true,
      mensaje: "Proyecto eliminado correctamente",
    };
  }

  // Asignar consultor a proyecto (Diagrama de Secuencia)
  // Implementación del diagrama de secuencia "Asignar Consultor a Proyecto"
  asignarConsultor(idProyecto, idConsultor) {
    // 1. Buscar proyecto
    const proyecto = this.proyectos.find((p) => p.idProyecto === idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    // 2. Buscar consultor disponible
    const consultores = StorageManager.getUsuarios().filter(
      (u) => u.rol === Rol.CONSULTOR
    );
    const consultor = consultores.find((c) => c.idUsuario === idConsultor);

    if (!consultor) {
      return {
        success: false,
        mensaje: "Consultor no encontrado",
      };
    }

    // 3. Asignar consultor al proyecto
    if (proyecto.agregarConsultor(idConsultor)) {
      StorageManager.saveProyectos(this.proyectos);

      return {
        success: true,
        mensaje: "Consultor asignado correctamente",
        proyecto: proyecto,
      };
    }

    return {
      success: false,
      mensaje: "El consultor ya está asignado al proyecto",
    };
  }

  // Remover consultor de proyecto
  removerConsultor(idProyecto, idConsultor) {
    const proyecto = this.proyectos.find((p) => p.idProyecto === idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    if (proyecto.removerConsultor(idConsultor)) {
      StorageManager.saveProyectos(this.proyectos);

      return {
        success: true,
        mensaje: "Consultor removido correctamente",
      };
    }

    return {
      success: false,
      mensaje: "El consultor no está asignado al proyecto",
    };
  }

  // Cambiar estado del proyecto
  cambiarEstado(idProyecto, nuevoEstado) {
    const proyecto = this.proyectos.find((p) => p.idProyecto === idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    if (proyecto.cambiarEstado(nuevoEstado)) {
      StorageManager.saveProyectos(this.proyectos);

      // Si el proyecto se finaliza, actualizar la solicitud
      if (nuevoEstado === EstadoProyecto.FINALIZADO) {
        const solicitud = solicitudController.consultar(
          proyecto.solicitudOrigen
        );
        if (solicitud && solicitud.estado === EstadoSolicitud.EN_PROGRESO) {
          solicitud.modificarEstado(EstadoSolicitud.COMPLETADA);
          StorageManager.saveSolicitudes(solicitudController.solicitudes);
        }
      }

      return {
        success: true,
        mensaje: `Estado cambiado a ${nuevoEstado}`,
        proyecto: proyecto,
      };
    }

    return {
      success: false,
      mensaje: `Transición inválida de ${proyecto.estado} a ${nuevoEstado}`,
    };
  }

  // Consultar proyecto
  consultar(idProyecto) {
    return this.proyectos.find((p) => p.idProyecto === idProyecto) || null;
  }

  // Listar proyectos
  listar(filtros = {}) {
    let resultado = [...this.proyectos];

    if (filtros.estado) {
      resultado = resultado.filter((p) => p.estado === filtros.estado);
    }

    // Filtrar por consultor asignado
    const usuario = authController.getCurrentUser();
    if (usuario && usuario.rol === Rol.CONSULTOR && !filtros.todos) {
      resultado = resultado.filter((p) =>
        p.consultores.includes(usuario.idConsultor)
      );
    }

    return resultado;
  }

  // Obtener estadísticas del proyecto
  getEstadisticas(idProyecto) {
    const proyecto = this.proyectar(idProyecto);
    if (!proyecto) return null;

    const tareas = StorageManager.getTareas().filter((t) =>
      proyecto.tareas.includes(t.idTarea)
    );
    const horasTotales = tareas.reduce(
      (sum, t) => sum + (t.horasRegistradas || 0),
      0
    );

    return {
      totalTareas: tareas.length,
      tareasCompletadas: tareas.filter(
        (t) => t.estado === EstadoTarea.COMPLETADA
      ).length,
      tareasEnProgreso: tareas.filter(
        (t) => t.estado === EstadoTarea.EN_PROGRESO
      ).length,
      tareasPendientes: tareas.filter((t) => t.estado === EstadoTarea.PENDIENTE)
        .length,
      horasTotales: horasTotales,
      consultoresAsignados: proyecto.consultores.length,
    };
  }
}

// Instancia global
const proyectoController = new ProyectoController();
