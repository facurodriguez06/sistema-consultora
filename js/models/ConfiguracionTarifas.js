// ConfiguracionTarifas.js - Configuración mensual de tarifas
class ConfiguracionTarifas {
  constructor(idConfiguracion, mesAnio) {
    this.idConfiguracion = idConfiguracion;
    this.mesAnio = mesAnio; // "2025-03"
    this.tarifasPorTipo = {}; // Map: idTipoServicio -> tarifa
    this.tarifaMultaCancelacion = 0;
    this.tarifaFijaMinima = 0;
    this.fechaCreacion = new Date().toISOString();
    this.notificadoClientes = false;
  }

  // Establecer tarifa para un tipo de servicio
  setTarifaTipo(idTipoServicio, tarifa) {
    this.tarifasPorTipo[idTipoServicio] = tarifa;
  }

  // Obtener tarifa de un tipo de servicio
  getTarifaTipo(idTipoServicio) {
    return this.tarifasPorTipo[idTipoServicio] || 0;
  }

  // Marcar como notificado a clientes
  marcarNotificado() {
    this.notificadoClientes = true;
    this.fechaNotificacion = new Date().toISOString();
  }

  static fromJSON(json) {
    return Object.assign(new ConfiguracionTarifas(), json);
  }

  toJSON() {
    return {
      idConfiguracion: this.idConfiguracion,
      mesAnio: this.mesAnio,
      tarifasPorTipo: this.tarifasPorTipo,
      tarifaMultaCancelacion: this.tarifaMultaCancelacion,
      tarifaFijaMinima: this.tarifaFijaMinima,
      fechaCreacion: this.fechaCreacion,
      notificadoClientes: this.notificadoClientes,
      fechaNotificacion: this.fechaNotificacion,
    };
  }
}
