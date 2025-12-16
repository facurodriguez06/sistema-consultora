// Clase Tarea
class Tarea {
  constructor(idTarea, descripcion, idProyecto, idConsultorAsignado) {
    this.idTarea = idTarea;
    this.descripcion = descripcion;
    this.fechaAsignacion = new Date().toISOString();
    this.fechaFinEstimada = null;
    this.estado = EstadoTarea.PENDIENTE;
    this.proyecto = idProyecto;
    this.consultorAsignado = idConsultorAsignado;
    this.horasRegistradas = 0;
  }

  marcarComoCompletada() {
    if (
      this.estado === EstadoTarea.EN_PROGRESO ||
      this.estado === EstadoTarea.PENDIENTE
    ) {
      this.estado = EstadoTarea.COMPLETADA;
      return true;
    }
    return false;
  }

  agregarHoras(horas) {
    if (horas > 0 && this.estado !== EstadoTarea.COMPLETADA) {
      this.horasRegistradas += horas;

      // Si la tarea está pendiente, cambiarla a en progreso
      if (this.estado === EstadoTarea.PENDIENTE) {
        this.estado = EstadoTarea.EN_PROGRESO;
      }

      return true;
    }
    return false;
  }

  cambiarEstado(nuevoEstado) {
    // Validar transiciones de estado
    const transicionesValidas = {
      [EstadoTarea.PENDIENTE]: [EstadoTarea.EN_PROGRESO, EstadoTarea.BLOQUEADA],
      [EstadoTarea.EN_PROGRESO]: [
        EstadoTarea.COMPLETADA,
        EstadoTarea.BLOQUEADA,
      ],
      [EstadoTarea.BLOQUEADA]: [EstadoTarea.PENDIENTE, EstadoTarea.EN_PROGRESO],
      [EstadoTarea.COMPLETADA]: [],
    };

    if (transicionesValidas[this.estado]?.includes(nuevoEstado)) {
      this.estado = nuevoEstado;
      return true;
    }
    return false;
  }

  toJSON() {
    return {
      idTarea: this.idTarea,
      descripcion: this.descripcion,
      fechaAsignacion: this.fechaAsignacion,
      fechaFinEstimada: this.fechaFinEstimada,
      estado: this.estado,
      proyecto: this.proyecto,
      consultorAsignado: this.consultorAsignado,
      horasRegistradas: this.horasRegistradas,
    };
  }

  static fromJSON(json) {
    const tarea = new Tarea(
      json.idTarea,
      json.descripcion,
      json.proyecto,
      json.consultorAsignado
    );
    tarea.fechaAsignacion = json.fechaAsignacion;
    tarea.fechaFinEstimada = json.fechaFinEstimada;
    tarea.estado = json.estado;
    tarea.horasRegistradas = json.horasRegistradas || 0;
    return tarea;
  }
}
