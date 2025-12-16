// ClienteController - Controlador de Gestión de Clientes (CU-001)
class ClienteController {
  constructor() {
    this.clientes = StorageManager.getClientes();
  }

  // Crear cliente (Flujo Principal CU-001)
  crear(datos) {
    // Validaciones según lógica descriptiva
    if (!datos.razonSocial || !datos.cuit || !datos.email) {
      return {
        success: false,
        mensaje: "Faltan datos requeridos (Razón Social, CUIT, Email)",
      };
    }

    if (!Validaciones.validarEmail(datos.email)) {
      return {
        success: false,
        mensaje: "Email inválido",
      };
    }

    if (!Validaciones.validarCUIT(datos.cuit)) {
      return {
        success: false,
        mensaje: "CUIT inválido (formato: XX-XXXXXXXX-X)",
      };
    }

    // Verificar que no exista un cliente con el mismo CUIT
    if (this.clientes.find((c) => c.cuit === datos.cuit)) {
      return {
        success: false,
        mensaje: "Ya existe un cliente con ese CUIT",
      };
    }

    const nuevoCliente = new Cliente(
      StorageManager.generarId("CLI"),
      datos.razonSocial,
      datos.cuit,
      datos.direccion || "",
      datos.telefono || "",
      datos.email
    );

    this.clientes.push(nuevoCliente);
    StorageManager.saveClientes(this.clientes);

    return {
      success: true,
      mensaje: "Cliente creado correctamente",
      cliente: nuevoCliente,
    };
  }

  // Modificar cliente
  modificar(idCliente, datos) {
    const cliente = this.clientes.find((c) => c.idCliente === idCliente);

    if (!cliente) {
      return {
        success: false,
        mensaje: "Cliente no encontrado",
      };
    }

    // Validaciones
    if (datos.email && !Validaciones.validarEmail(datos.email)) {
      return {
        success: false,
        mensaje: "Email inválido",
      };
    }

    // Actualizar datos
    if (datos.razonSocial) cliente.razonSocial = datos.razonSocial;
    if (datos.direccion) cliente.direccion = datos.direccion;
    if (datos.telefono) cliente.telefono = datos.telefono;
    if (datos.email) cliente.email = datos.email;

    StorageManager.saveClientes(this.clientes);

    return {
      success: true,
      mensaje: "Cliente modificado correctamente",
      cliente: cliente,
    };
  }

  // Eliminar cliente
  eliminar(idCliente) {
    // Verificar que no tenga solicitudes activas
    const solicitudes = StorageManager.getSolicitudes();
    const tieneSolicitudesActivas = solicitudes.some(
      (s) =>
        s.idCliente === idCliente &&
        ![
          EstadoSolicitud.RECHAZADA,
          EstadoSolicitud.COMPLETADA,
          EstadoSolicitud.CANCELADA,
        ].includes(s.estado)
    );

    if (tieneSolicitudesActivas) {
      return {
        success: false,
        mensaje:
          "No se puede eliminar el cliente porque tiene solicitudes activas",
      };
    }

    const index = this.clientes.findIndex((c) => c.idCliente === idCliente);
    if (index === -1) {
      return {
        success: false,
        mensaje: "Cliente no encontrado",
      };
    }

    this.clientes.splice(index, 1);
    StorageManager.saveClientes(this.clientes);

    return {
      success: true,
      mensaje: "Cliente eliminado correctamente",
    };
  }

  // Consultar cliente
  consultar(idCliente) {
    const cliente = this.clientes.find((c) => c.idCliente === idCliente);
    return cliente || null;
  }

  // Listar todos los clientes
  listar() {
    return this.clientes;
  }

  // Buscar clientes por término
  buscar(termino) {
    const terminoLower = termino.toLowerCase();
    return this.clientes.filter(
      (c) =>
        c.razonSocial.toLowerCase().includes(terminoLower) ||
        c.cuit.includes(termino) ||
        c.email.toLowerCase().includes(terminoLower)
    );
  }

  // Obtener estadísticas del cliente
  getEstadisticas(idCliente) {
    const solicitudes = StorageManager.getSolicitudes().filter(
      (s) => s.idCliente === idCliente
    );

    return {
      totalSolicitudes: solicitudes.length,
      solicitudesActivas: solicitudes.filter(
        (s) => s.estado === EstadoSolicitud.EN_PROGRESO
      ).length,
      solicitudesCompletadas: solicitudes.filter(
        (s) => s.estado === EstadoSolicitud.COMPLETADA
      ).length,
      solicitudesRechazadas: solicitudes.filter(
        (s) => s.estado === EstadoSolicitud.RECHAZADA
      ).length,
    };
  }
}

// Instancia global
const clienteController = new ClienteController();
