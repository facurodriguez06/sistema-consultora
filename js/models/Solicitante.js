// Clase Solicitante (hereda de Usuario)
class Solicitante extends Usuario {
  constructor(idUsuario, nombreUsuario, contrasenia, email, empresa, telefono) {
    super(idUsuario, nombreUsuario, contrasenia, Rol.SOLICITANTE, email);
    this.idSolicitante = idUsuario;
    this.empresa = empresa;
    this.telefono = telefono;
  }

  crearSolicitudServicio(datos) {
    // Lógica delegada al controlador
    return {
      ...datos,
      idSolicitante: this.idSolicitante,
      fechaCreacion: new Date().toISOString(),
      estado: EstadoSolicitud.NUEVA,
    };
  }

  consultarSolicitud(id) {
    const solicitudes = StorageManager.getSolicitudes();
    return solicitudes.find(
      (s) => s.idSolicitud === id && s.idSolicitante === this.idSolicitante
    );
  }

  toJSON() {
    return {
      ...super.toJSON(),
      idSolicitante: this.idSolicitante,
      empresa: this.empresa,
      telefono: this.telefono,
    };
  }
}
