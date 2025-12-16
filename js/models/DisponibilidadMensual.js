// DisponibilidadMensual.js - Disponibilidad de horas min/max de consultores por mes
class DisponibilidadMensual {
  constructor(
    idDisponibilidad,
    idConsultor,
    mesAnio,
    horasMinimas,
    horasMaximas
  ) {
    this.idDisponibilidad = idDisponibilidad;
    this.idConsultor = idConsultor;
    this.mesAnio = mesAnio; // Formato: "2025-03"
    this.horasMinimas = horasMinimas;
    this.horasMaximas = horasMaximas;
  }

  // Calcular horas asignadas (se llama desde controlador)
  calcularHorasAsignadas(servicios) {
    return servicios
      .filter(
        (s) =>
          s.consultorAsignado === this.idConsultor &&
          s.mesAnio === this.mesAnio &&
          [
            EstadoServicio.ASIGNADA,
            EstadoServicio.EN_PROGRESO,
            EstadoServicio.COMPLETADA,
          ].includes(s.estado)
      )
      .reduce((total, s) => total + (s.horasEstimadas || 0), 0);
  }

  // Calcular horas disponibles
  calcularHorasDisponibles(horasAsignadas) {
    return this.horasMaximas - horasAsignadas;
  }

  // Validar si puede tomar más horas
  puedeTomar(horas, horasAsignadas) {
    const disponibles = this.calcularHorasDisponibles(horasAsignadas);
    return disponibles >= horas;
  }

  static fromJSON(json) {
    return Object.assign(new DisponibilidadMensual(), json);
  }

  toJSON() {
    return {
      idDisponibilidad: this.idDisponibilidad,
      idConsultor: this.idConsultor,
      mesAnio: this.mesAnio,
      horasMinimas: this.horasMinimas,
      horasMaximas: this.horasMaximas,
    };
  }
}
