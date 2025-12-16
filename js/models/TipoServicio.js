// TipoServicio.js - Tipos de servicios que la consultora puede prestar
class TipoServicio {
  constructor(idTipoServicio, nombre, descripcion) {
    this.idTipoServicio = idTipoServicio;
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.activo = true;
  }

  // Métodos de utilidad
  static fromJSON(json) {
    return Object.assign(new TipoServicio(), json);
  }

  toJSON() {
    return {
      idTipoServicio: this.idTipoServicio,
      nombre: this.nombre,
      descripcion: this.descripcion,
      activo: this.activo,
    };
  }
}
