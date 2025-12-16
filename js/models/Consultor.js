// Consultor.js - Profesional independiente con especialidades y disponibilidad
class Consultor extends Usuario {
  constructor(idUsuario, nombreUsuario, contrasenia, email, nombre) {
    super(idUsuario, nombreUsuario, contrasenia, Rol.CONSULTOR, email);
    this.idConsultor = idUsuario;
    this.nombre = nombre;
    this.especialidades = []; // IDs de TipoServicio
    this.disponibilidades = []; // IDs de DisponibilidadMensual
  }

  // Agregar especialidad (tipo de servicio)
  agregarEspecialidad(idTipoServicio) {
    if (!this.especialidades.includes(idTipoServicio)) {
      this.especialidades.push(idTipoServicio);
      return true;
    }
    return false;
  }

  // Remover especialidad
  removerEspecialidad(idTipoServicio) {
    const index = this.especialidades.indexOf(idTipoServicio);
    if (index !== -1) {
      this.especialidades.splice(index, 1);
      return true;
    }
    return false;
  }

  // Verificar si puede atender un tipo de servicio
  puedeAtender(idTipoServicio) {
    return this.especialidades.includes(idTipoServicio);
  }

  static fromJSON(json) {
    const consultor = Object.assign(new Consultor(), json);
    consultor.rol = Rol.CONSULTOR;
    return consultor;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      idConsultor: this.idConsultor,
      nombre: this.nombre,
      especialidades: this.especialidades,
      disponibilidades: this.disponibilidades,
    };
  }
}
