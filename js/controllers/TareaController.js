// TareaController - Controlador de Gestión de Tareas (CU-005)
class TareaController {
  constructor() {
    this.tareas = StorageManager.getTareas();
  }

  // Crear tarea en proyecto (Flujo Principal CU-005)
  crear(datos) {
    // Validaciones
    if (!datos.descripcion || !datos.idProyecto || !datos.idConsultorAsignado) {
      return {
        success: false,
        mensaje: "Faltan datos requeridos (Descripción, Proyecto, Consultor)",
      };
    }

    // Verificar que el proyecto existe
    const proyecto = proyectoController.consultar(datos.idProyecto);
    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    // Verificar que el consultor está asignado al proyecto
    if (!proyecto.consultores.includes(datos.idConsultorAsignado)) {
      return {
        success: false,
        mensaje: "El consultor no está asignado a este proyecto",
      };
    }

    // Crear tarea
    const nuevaTarea = new Tarea(
      StorageManager.generarId("TAR"),
      datos.descripcion,
      datos.idProyecto,
      datos.idConsultorAsignado
    );

    if (datos.fechaFinEstimada) {
      nuevaTarea.fechaFinEstimada = datos.fechaFinEstimada;
    }

    // Guardar tarea
    this.tareas.push(nuevaTarea);
    StorageManager.saveTareas(this.tareas);

    // Agregar tarea al proyecto
    proyecto.agregarTarea(nuevaTarea.idTarea);
    StorageManager.saveProyectos(proyectoController.proyectos);

    return {
      success: true,
      mensaje: "Tarea creada correctamente",
      tarea: nuevaTarea,
    };
  }

  // Modificar tarea
  modificar(idTarea, datos) {
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    // Validar permisos
    const usuario = authController.getCurrentUser();
    if (
      usuario.rol === Rol.CONSULTOR &&
      tarea.consultorAsignado !== usuario.idConsultor
    ) {
      return {
        success: false,
        mensaje: "No tiene permisos para modificar esta tarea",
      };
    }

    // No se puede modificar una tarea completada
    if (tarea.estado === EstadoTarea.COMPLETADA) {
      return {
        success: false,
        mensaje: "No se puede modificar una tarea completada",
      };
    }

    // Actualizar datos
    if (datos.descripcion) tarea.descripcion = datos.descripcion;
    if (datos.fechaFinEstimada) tarea.fechaFinEstimada = datos.fechaFinEstimada;

    StorageManager.saveTareas(this.tareas);

    return {
      success: true,
      mensaje: "Tarea modificada correctamente",
      tarea: tarea,
    };
  }

  // Eliminar tarea
  eliminar(idTarea) {
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    // Solo se puede eliminar si está pendiente o bloqueada
    if (
      ![EstadoTarea.PENDIENTE, EstadoTarea.BLOQUEADA].includes(tarea.estado)
    ) {
      return {
        success: false,
        mensaje: `No se puede eliminar una tarea en estado ${tarea.estado}`,
      };
    }

    // Remover del proyecto
    const proyecto = proyectoController.consultar(tarea.proyecto);
    if (proyecto) {
      const index = proyecto.tareas.indexOf(idTarea);
      if (index !== -1) {
        proyecto.tareas.splice(index, 1);
        StorageManager.saveProyectos(proyectoController.proyectos);
      }
    }

    // Eliminar tarea
    const index = this.tareas.findIndex((t) => t.idTarea === idTarea);
    this.tareas.splice(index, 1);
    StorageManager.saveTareas(this.tareas);

    return {
      success: true,
      mensaje: "Tarea eliminada correctamente",
    };
  }

  // Asignar o reasignar tarea a consultor
  asignar(idTarea, idConsultor) {
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    // Verificar que el consultor está en el proyecto
    const proyecto = proyectoController.consultar(tarea.proyecto);
    if (!proyecto || !proyecto.consultores.includes(idConsultor)) {
      return {
        success: false,
        mensaje: "El consultor debe estar asignado al proyecto",
      };
    }

    tarea.consultorAsignado = idConsultor;
    StorageManager.saveTareas(this.tareas);

    return {
      success: true,
      mensaje: "Tarea asignada correctamente",
      tarea: tarea,
    };
  }

  // Registrar horas en tarea (Diagrama de Secuencia)
  // Implementación del diagrama de secuencia "Registrar Horas en Tarea"
  registrarHoras(idTarea, horas) {
    // 1. Buscar tarea
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    // 2. Verificar que el consultor actual es el asignado
    const usuario = authController.getCurrentUser();
    if (
      usuario.rol === Rol.CONSULTOR &&
      tarea.consultorAsignado !== usuario.idConsultor
    ) {
      return {
        success: false,
        mensaje: "Solo el consultor asignado puede registrar horas",
      };
    }

    // Validar horas
    if (!Validaciones.validarNumeroPositivo(horas)) {
      return {
        success: false,
        mensaje: "Las horas deben ser un número positivo",
      };
    }

    // 3. Agregar horas (según diagrama de secuencia)
    if (tarea.agregarHoras(horas)) {
      StorageManager.saveTareas(this.tareas);

      return {
        success: true,
        mensaje: `${horas} hora(s) registrada(s) correctamente`,
        tarea: tarea,
        horasTotales: tarea.horasRegistradas,
      };
    }

    return {
      success: false,
      mensaje: "No se pueden registrar horas en una tarea completada",
    };
  }

  // Marcar tarea como completada
  completar(idTarea) {
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    if (tarea.marcarComoCompletada()) {
      StorageManager.saveTareas(this.tareas);

      return {
        success: true,
        mensaje: "Tarea marcada como completada",
        tarea: tarea,
      };
    }

    return {
      success: false,
      mensaje: "No se puede completar la tarea",
    };
  }

  // Cambiar estado de tarea
  cambiarEstado(idTarea, nuevoEstado) {
    const tarea = this.tareas.find((t) => t.idTarea === idTarea);

    if (!tarea) {
      return {
        success: false,
        mensaje: "Tarea no encontrada",
      };
    }

    if (tarea.cambiarEstado(nuevoEstado)) {
      StorageManager.saveTareas(this.tareas);

      return {
        success: true,
        mensaje: `Estado cambiado a ${nuevoEstado}`,
        tarea: tarea,
      };
    }

    return {
      success: false,
      mensaje: `Transición inválida de ${tarea.estado} a ${nuevoEstado}`,
    };
  }

  // Consultar tarea
  consultar(idTarea) {
    return this.tareas.find((t) => t.idTarea === idTarea) || null;
  }

  // Listar tareas
  listar(filtros = {}) {
    let resultado = [...this.tareas];

    // Filtrar por proyecto
    if (filtros.idProyecto) {
      resultado = resultado.filter((t) => t.proyecto === filtros.idProyecto);
    }

    // Filtrar por consultor
    if (filtros.idConsultor) {
      resultado = resultado.filter(
        (t) => t.consultorAsignado === filtros.idConsultor
      );
    }

    // Si es consultor, mostrar solo sus tareas
    const usuario = authController.getCurrentUser();
    if (usuario && usuario.rol === Rol.CONSULTOR && !filtros.todos) {
      resultado = resultado.filter(
        (t) => t.consultorAsignado === usuario.idConsultor
      );
    }

    // Filtrar por estado
    if (filtros.estado) {
      resultado = resultado.filter((t) => t.estado === filtros.estado);
    }

    return resultado;
  }
}

// Instancia global
const tareaController = new TareaController();
