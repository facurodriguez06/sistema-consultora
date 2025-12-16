// ConsultorController.js - CU-009 y CU-010
class ConsultorController {
  constructor() {
    this.storageKey = "consultores";
  }

  listar() {
    return StorageManager.get(this.storageKey).map((c) =>
      Consultor.fromJSON(c)
    );
  }

  consultar(idConsultor) {
    const consultores = StorageManager.get(this.storageKey);
    const cons = consultores.find((c) => c.idConsultor === idConsultor);
    return cons ? Consultor.fromJSON(cons) : null;
  }

  modificar(idConsultor, datos) {
    const consultores = StorageManager.get(this.storageKey);
    const index = consultores.findIndex((c) => c.idConsultor === idConsultor);
    if (index !== -1) {
      consultores[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, consultores);
      return { success: true };
    }
    return { success: false };
  }

  // CU-010: Actualizar especialidades
  agregarEspecialidad(idConsultor, idTipoServicio) {
    const consultor = this.consultar(idConsultor);
    if (consultor && consultor.agregarEspecialidad(idTipoServicio)) {
      this.modificar(idConsultor, consultor);
      return { success: true, mensaje: "Especialidad agregada" };
    }
    return { success: false };
  }

  removerEspecialidad(idConsultor, idTipoServicio) {
    const consultor = this.consultar(idConsultor);
    if (consultor && consultor.removerEspecialidad(idTipoServicio)) {
      this.modificar(idConsultor, consultor);
      return { success: true, mensaje: "Especialidad removida" };
    }
    return { success: false };
  }
}

const consultorController = new ConsultorController();

// ClienteController.js - Actualizado
class ClienteController {
  constructor() {
    this.storageKey = "clientes";
  }

  crear(datos) {
    if (!Cliente.validarCUIT(datos.cuit)) {
      return { success: false, mensaje: "CUIT inválido" };
    }

    const clientes = StorageManager.get(this.storageKey);
    const idCliente = StorageManager.generateId("CLI");

    const cliente = new Cliente(
      idCliente,
      datos.razonSocial,
      datos.cuit,
      datos.direccion,
      datos.telefono,
      datos.email
    );

    clientes.push(cliente);
    StorageManager.save(this.storageKey, clientes);

    return { success: true, mensaje: "Cliente creado", cliente };
  }

  consultar(idCliente) {
    const clientes = StorageManager.get(this.storageKey);
    const cli = clientes.find((c) => c.idCliente === idCliente);
    return cli ? Cliente.fromJSON(cli) : null;
  }

  listar() {
    return StorageManager.get(this.storageKey).map((c) => Cliente.fromJSON(c));
  }

  modificar(idCliente, datos) {
    const clientes = StorageManager.get(this.storageKey);
    const index = clientes.findIndex((c) => c.idCliente === idCliente);
    if (index !== -1) {
      clientes[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, clientes);
      return { success: true, mensaje: "Cliente actualizado" };
    }
    return { success: false };
  }

  eliminar(idCliente) {
    // Verificar que no tenga convenios activos
    const convenios = convenioController.listar({ idCliente, vigentes: true });
    if (convenios.length > 0) {
      return {
        success: false,
        mensaje: "No se puede eliminar: tiene convenios activos",
      };
    }

    const clientes = StorageManager.get(this.storageKey);
    const filtered = clientes.filter((c) => c.idCliente !== idCliente);
    StorageManager.save(this.storageKey, filtered);
    return { success: true, mensaje: "Cliente eliminado" };
  }
}

const clienteController = new ClienteController();

// AuthController.js - Con roles correctos
class AuthController {
  constructor() {
    this.storageKey = "usuarios";
    this.currentUser = null;
  }

  login(nombreUsuario, contrasenia) {
    const usuarios = StorageManager.get(this.storageKey);
    const usuario = usuarios.find((u) => u.nombreUsuario === nombreUsuario);

    if (!usuario || !Usuario.fromJSON(usuario).iniciarSesion(contrasenia)) {
      return { success: false, mensaje: "Credenciales inválidas" };
    }

    this.currentUser = Usuario.fromJSON(usuario);
    sessionStorage.setItem("currentUser", JSON.stringify(usuario));
    return { success: true, usuario: this.currentUser };
  }

  logout() {
    this.currentUser = null;
    sessionStorage.removeItem("currentUser");
    return { success: true };
  }

  getCurrentUser() {
    if (!this.currentUser) {
      const stored = sessionStorage.getItem("currentUser");
      if (stored) {
        this.currentUser = Usuario.fromJSON(JSON.parse(stored));
      }
    }
    return this.currentUser;
  }

  isCliente() {
    return this.currentUser && this.currentUser.rol === Rol.CLIENTE;
  }

  isConsultor() {
    return this.currentUser && this.currentUser.rol === Rol.CONSULTOR;
  }

  isSocio() {
    return this.currentUser && this.currentUser.rol === Rol.SOCIO_CONSULTORA;
  }
}

const authController = new AuthController();
