// Clase Reunion
class Reunion {
  constructor(idReunion, fechaHora, lugar, motivo) {
    this.idReunion = idReunion;
    this.fechaHora = fechaHora;
    this.lugar = lugar;
    this.motivo = motivo;
    this.idSolicitud = null;
    this.idProyecto = null;
    this.participantes = []; // Array de idUsuario
  }

  agregarParticipante(idUsuario) {
    if (!this.participantes.includes(idUsuario)) {
      this.participantes.push(idUsuario);
      return true;
    }
    return false;
  }

  removerParticipante(idUsuario) {
    const index = this.participantes.indexOf(idUsuario);
    if (index !== -1) {
      this.participantes.splice(index, 1);
      return true;
    }
    return false;
  }

  asociarSolicitud(idSolicitud) {
    this.idSolicitud = idSolicitud;
    return true;
  }

  asociarProyecto(idProyecto) {
    this.idProyecto = idProyecto;
    return true;
  }

  enviarRecordatorio() {
    // Simulación de envío de recordatorio
    console.log(
      `Recordatorio enviado para la reunión ${this.idReunion} el ${this.fechaHora}`
    );
    return {
      mensaje: `Recordatorio enviado a ${this.participantes.length} participantes`,
      fechaEnvio: new Date().toISOString(),
    };
  }

  toJSON() {
    return {
      idReunion: this.idReunion,
      fechaHora: this.fechaHora,
      lugar: this.lugar,
      motivo: this.motivo,
      idSolicitud: this.idSolicitud,
      idProyecto: this.idProyecto,
      participantes: this.participantes,
    };
  }

  static fromJSON(json) {
    const reunion = new Reunion(
      json.idReunion,
      json.fechaHora,
      json.lugar,
      json.motivo
    );
    reunion.idSolicitud = json.idSolicitud;
    reunion.idProyecto = json.idProyecto;
    reunion.participantes = json.participantes || [];
    return reunion;
  }
}
