// Actualización de Cliente.js - CLIENTE puede solicitar servicios y aprobarlos
class Cliente {
  constructor(idCliente, razonSocial, cuit, direccion, telefono, email) {
    this.idCliente = idCliente;
    this.razonSocial = razonSocial;
    this.cuit = cuit;
    this.direccion = direccion;
    this.telefono = telefono;
    this.email = email;
    this.convenios = []; // IDs de convenios
    this.activo = true;
  }

  // Agregar convenio
  agregarConvenio(idConvenio) {
    if (!this.convenios.includes(idConvenio)) {
      this.convenios.push(idConvenio);
      return true;
    }
    return false;
  }

  // Validar CUIT argentino
  static validarCUIT(cuit) {
    const regex = /^\d{2}-\d{8}-\d$/;
    return regex.test(cuit);
  }

  static fromJSON(json) {
    return Object.assign(new Cliente(), json);
  }

  toJSON() {
    return {
      idCliente: this.idCliente,
      razonSocial: this.razonSocial,
      cuit: this.cuit,
      direccion: this.direccion,
      telefono: this.telefono,
      email: this.email,
      convenios: this.convenios,
      activo: this.activo,
    };
  }
}
