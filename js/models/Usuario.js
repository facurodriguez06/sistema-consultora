// Roles correctos del sistema
const Rol = {
  CLIENTE: "CLIENTE",
  CONSULTOR: "CONSULTOR",
  SOCIO_CONSULTORA: "SOCIO_CONSULTORA",
};

// Usuario.js - Clase base para autenticación
class Usuario {
  constructor(idUsuario, nombreUsuario, contrasenia, rol, email) {
    this.idUsuario = idUsuario;
    this.nombreUsuario = nombreUsuario;
    this.contrasenia = contrasenia;
    this.rol = rol; // CLIENTE, CONSULTOR, SOCIO_CONSULTORA
    this.email = email;
  }

  iniciarSesion(contrasenia) {
    return this.contrasenia === contrasenia;
  }

  modificarContrasenia(nuevaContrasenia) {
    this.contrasenia = nuevaContrasenia;
    return true;
  }

  static fromJSON(json) {
    return Object.assign(new Usuario(), json);
  }

  toJSON() {
    return {
      idUsuario: this.idUsuario,
      nombreUsuario: this.nombreUsuario,
      contrasenia: this.contrasenia,
      rol: this.rol,
      email: this.email,
    };
  }
}
