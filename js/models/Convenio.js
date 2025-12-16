// Estados de Convenio según DTE
const EstadoConvenio = {
  BORRADOR: "BORRADOR",
  EN_REVISION: "EN_REVISION",
  APROBADO: "APROBADO",
  RECHAZADO: "RECHAZADO",
  ACTIVO: "ACTIVO",
  FINALIZADO: "FINALIZADO",
  CANCELADO: "CANCELADO",
};

// Estados de Servicio (según enunciado y DTE)
const EstadoServicio = {
  SOLICITADA: "SOLICITADA",
  RECHAZADA: "RECHAZADA",
  ASIGNADA: "ASIGNADA",
  EN_PROGRESO: "EN_PROGRESO",
  COMPLETADA: "COMPLETADA",
  APROBADA_CLIENTE: "APROBADA_CLIENTE",
  RECHAZADA_CLIENTE: "RECHAZADA_CLIENTE",
  REQUIERE_REFINAMIENTO: "REQUIERE_REFINAMIENTO",
};

// Convenio.js - Convenio Comercial entre consultora y cliente
class Convenio {
  constructor(idConvenio, idCliente, proyecto, fechaInicio, fechaFin) {
    this.idConvenio = idConvenio;
    this.idCliente = idCliente;
    this.proyecto = proyecto; // Nombre del proyecto específico
    this.fechaInicio = fechaInicio; // "2025-03-01"
    this.fechaFin = fechaFin; // "2027-06-30"
    this.estado = EstadoConvenio.BORRADOR;
    this.tarifaMultaCancelacion = 0; // $
    this.tarifaFijaMinima = 0; // $
    this.detalles = []; // Array de ConvenioDetalle
    this.fechaFirma = null;
    this.fechaCancelacion = null;
  }

  // Agregar detalle de horas por tipo de servicio
  agregarDetalle(detalle) {
    // Verificar que no exista ya el tipo de servicio
    const existe = this.detalles.find(
      (d) => d.idTipoServicio === detalle.idTipoServicio
    );
    if (!existe) {
      this.detalles.push(detalle);
      return true;
    }
    return false;
  }

  // Transiciones de estado según DTE
  enviarARevision() {
    if (this.estado === EstadoConvenio.BORRADOR) {
      this.estado = EstadoConvenio.EN_REVISION;
      return true;
    }
    return false;
  }

  aprobar() {
    if (this.estado === EstadoConvenio.EN_REVISION) {
      this.estado = EstadoConvenio.APROBADO;
      return true;
    }
    return false;
  }

  rechazar() {
    if (this.estado === EstadoConvenio.EN_REVISION) {
      this.estado = EstadoConvenio.RECHAZADO;
      return true;
    }
    return false;
  }

  firmar() {
    if (this.estado === EstadoConvenio.APROBADO) {
      this.estado = EstadoConvenio.ACTIVO;
      this.fechaFirma = new Date().toISOString();
      return true;
    }
    return false;
  }

  finalizar() {
    if (this.estado === EstadoConvenio.ACTIVO) {
      this.estado = EstadoConvenio.FINALIZADO;
      return true;
    }
    return false;
  }

  cancelar() {
    if (this.estado === EstadoConvenio.ACTIVO) {
      this.estado = EstadoConvenio.CANCELADO;
      this.fechaCancelacion = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Verificar si está vigente
  estaVigente() {
    if (this.estado !== EstadoConvenio.ACTIVO) return false;

    const hoy = new Date();
    const inicio = new Date(this.fechaInicio);
    const fin = new Date(this.fechaFin);

    return hoy >= inicio && hoy <= fin;
  }

  // Obtener horas mínimas para un tipo de servicio
  getHorasMinimasTipo(idTipoServicio) {
    const detalle = this.detalles.find(
      (d) => d.idTipoServicio === idTipoServicio
    );
    return detalle ? detalle.horasMinimasMensuales : 0;
  }

  static fromJSON(json) {
    const convenio = Object.assign(new Convenio(), json);
    // Deserializar detalles
    if (json.detalles) {
      convenio.detalles = json.detalles.map((d) => ConvenioDetalle.fromJSON(d));
    }
    return convenio;
  }

  toJSON() {
    return {
      idConvenio: this.idConvenio,
      idCliente: this.idCliente,
      proyecto: this.proyecto,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      estado: this.estado,
      tarifaMultaCancelacion: this.tarifaMultaCancelacion,
      tarifaFijaMinima: this.tarifaFijaMinima,
      detalles: this.detalles.map((d) => d.toJSON()),
      fechaFirma: this.fechaFirma,
      fechaCancelacion: this.fechaCancelacion,
    };
  }
}

// ConvenioDetalle.js - Detalle de horas por tipo de servicio en un convenio
class ConvenioDetalle {
  constructor(idConvenio, idTipoServicio, horasMinimasMensuales) {
    this.idConvenio = idConvenio;
    this.idTipoServicio = idTipoServicio;
    this.horasMinimasMensuales = horasMinimasMensuales; // Horas mínimas comprometidas por mes
  }

  static fromJSON(json) {
    return Object.assign(new ConvenioDetalle(), json);
  }

  toJSON() {
    return {
      idConvenio: this.idConvenio,
      idTipoServicio: this.idTipoServicio,
      horasMinimasMensuales: this.horasMinimasMensuales,
    };
  }
}
