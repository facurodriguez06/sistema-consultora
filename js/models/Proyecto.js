// Clase Proyecto
class Proyecto {
  constructor(idProyecto, nombreProyecto, descripcion, idSolicitudOrigen) {
    this.idProyecto = idProyecto;
    this.nombreProyecto = nombreProyecto;
    this.descripcion = descripcion;
    this.fechaInicio = new Date().toISOString();
    this.fechaFinEstimada = null;
    this.fechaFinReal = null;
    this.estado = EstadoProyecto.PLANIFICADO;
    this.solicitudOrigen = idSolicitudOrigen;
    this.consultores = [];
    this.tareas = [];
  }

  agregarConsultor(idConsultor) {
    if (!this.consultores.includes(idConsultor)) {
      this.consultores.push(idConsultor);
      return true;
    }
    return false;
  }

  removerConsultor(idConsultor) {
    const index = this.consultores.indexOf(idConsultor);
    if (index !== -1) {
      this.consultores.splice(index, 1);
      return true;
    }
    return false;
  }

  agregarTarea(idTarea) {
    if (!this.tareas.includes(idTarea)) {
      this.tareas.push(idTarea);
      return true;
    }
    return false;
  }

  cambiarEstado(nuevoEstado) {
    // Validar transiciones de estado
    const transicionesValidas = {
      [EstadoProyecto.PLANIFICADO]: [
        EstadoProyecto.EN_EJECUCION,
        EstadoProyecto.CANCELADO,
      ],
      [EstadoProyecto.EN_EJECUCION]: [
        EstadoProyecto.FINALIZADO,
        EstadoProyecto.CANCELADO,
      ],
      [EstadoProyecto.FINALIZADO]: [],
      [EstadoProyecto.CANCELADO]: [],
    };

    if (transicionesValidas[this.estado]?.includes(nuevoEstado)) {
      this.estado = nuevoEstado;
      if (nuevoEstado === EstadoProyecto.FINALIZADO) {
        this.fechaFinReal = new Date().toISOString();
      }
      return true;
    }
    return false;
  }

  getDatosFacturacion() {
    const tareas = StorageManager.getTareas().filter((t) =>
      this.tareas.includes(t.idTarea)
    );
    const horasTotales = tareas.reduce(
      (sum, t) => sum + (t.horasRegistradas || 0),
      0
    );
    const tarifaPorHora = 5000; // Tarifa base por hora

    return {
      nombreProyecto: this.nombreProyecto,
      horasTotales: horasTotales,
      montoBase: horasTotales * tarifaPorHora,
      descripcion: this.descripcion,
    };
  }

  toJSON() {
    return {
      idProyecto: this.idProyecto,
      nombreProyecto: this.nombreProyecto,
      descripcion: this.descripcion,
      fechaInicio: this.fechaInicio,
      fechaFinEstimada: this.fechaFinEstimada,
      fechaFinReal: this.fechaFinReal,
      estado: this.estado,
      solicitudOrigen: this.solicitudOrigen,
      consultores: this.consultores,
      tareas: this.tareas,
    };
  }

  static fromJSON(json) {
    const proyecto = new Proyecto(
      json.idProyecto,
      json.nombreProyecto,
      json.descripcion,
      json.solicitudOrigen
    );
    proyecto.fechaInicio = json.fechaInicio;
    proyecto.fechaFinEstimada = json.fechaFinEstimada;
    proyecto.fechaFinReal = json.fechaFinReal;
    proyecto.estado = json.estado;
    proyecto.consultores = json.consultores || [];
    proyecto.tareas = json.tareas || [];
    return proyecto;
  }
}
