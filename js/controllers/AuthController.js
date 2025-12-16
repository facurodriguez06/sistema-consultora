// AuthController - Controlador de Autenticación
class AuthController {
  constructor() {
    this.currentUser = null;
  }

  // Iniciar sesión
  login(nombreUsuario, contrasenia) {
    const usuarios = StorageManager.getUsuarios();
    const usuario = usuarios.find((u) => u.nombreUsuario === nombreUsuario);

    if (!usuario) {
      return {
        success: false,
        mensaje: "Usuario no encontrado",
      };
    }

    if (usuario.iniciarSesion(contrasenia)) {
      this.currentUser = usuario;
      StorageManager.setCurrentUser(usuario);

      return {
        success: true,
        mensaje: "Sesión iniciada correctamente",
        usuario: usuario,
      };
    }

    return {
      success: false,
      mensaje: "Contraseña incorrecta",
    };
  }

  // Cerrar sesión
  logout() {
    if (this.currentUser) {
      this.currentUser.cerrarSesion();
      this.currentUser = null;
      StorageManager.clearCurrentUser();
      return true;
    }
    return false;
  }

  // Obtener usuario actual
  getCurrentUser() {
    if (!this.currentUser) {
      this.currentUser = StorageManager.getCurrentUser();
    }
    return this.currentUser;
  }

  // Verificar si hay sesión activa
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  // Verificar si el usuario tiene un rol específico
  hasRole(rol) {
    const user = this.getCurrentUser();
    return user && user.rol === rol;
  }

  // Verificar si el usuario es administrador
  isAdmin() {
    return this.hasRole(Rol.ADMINISTRADOR);
  }

  // Verificar si el usuario es consultor
  isConsultor() {
    return this.hasRole(Rol.CONSULTOR);
  }

  // Verificar si el usuario es solicitante
  isSolicitante() {
    return this.hasRole(Rol.SOLICITANTE);
  }

  // Cambiar contraseña del usuario actual
  cambiarContrasenia(contrasenaActual, nuevaContrasenia) {
    const user = this.getCurrentUser();

    if (!user) {
      return {
        success: false,
        mensaje: "No hay sesión activa",
      };
    }

    if (!user.iniciarSesion(contrasenaActual)) {
      return {
        success: false,
        mensaje: "Contraseña actual incorrecta",
      };
    }

    if (user.modificarContrasenia(nuevaContrasenia)) {
      // Actualizar en el storage
      const usuarios = StorageManager.getUsuarios();
      const index = usuarios.findIndex((u) => u.idUsuario === user.idUsuario);
      if (index !== -1) {
        usuarios[index] = user.toJSON();
        StorageManager.saveUsuarios(usuarios);
      }

      return {
        success: true,
        mensaje: "Contraseña cambiada correctamente",
      };
    }

    return {
      success: false,
      mensaje: "La nueva contraseña debe tener al menos 6 caracteres",
    };
  }

  // Registrar nuevo usuario (solo admin)
  registrarUsuario(datos) {
    if (!this.isAdmin()) {
      return {
        success: false,
        mensaje: "No tiene permisos para registrar usuarios",
      };
    }

    // Validar datos
    if (
      !datos.nombreUsuario ||
      !datos.contrasenia ||
      !datos.email ||
      !datos.rol
    ) {
      return {
        success: false,
        mensaje: "Faltan datos requeridos",
      };
    }

    // Verificar si el usuario ya existe
    const usuarios = StorageManager.getUsuarios();
    if (usuarios.find((u) => u.nombreUsuario === datos.nombreUsuario)) {
      return {
        success: false,
        mensaje: "El nombre de usuario ya existe",
      };
    }

    // Crear usuario según el rol
    let nuevoUsuario;
    const id = StorageManager.generarId("USR");

    if (datos.rol === Rol.CONSULTOR) {
      nuevoUsuario = new Consultor(
        id,
        datos.nombreUsuario,
        datos.contrasenia,
        datos.email,
        datos.especialidad || "",
        datos.nivelExperiencia || 1
      );
    } else if (datos.rol === Rol.SOLICITANTE) {
      nuevoUsuario = new Solicitante(
        id,
        datos.nombreUsuario,
        datos.contrasenia,
        datos.email,
        datos.empresa || "",
        datos.telefono || ""
      );
    } else {
      nuevoUsuario = new Usuario(
        id,
        datos.nombreUsuario,
        datos.contrasenia,
        datos.rol,
        datos.email
      );
    }

    usuarios.push(nuevoUsuario.toJSON());
    StorageManager.saveUsuarios(usuarios);

    return {
      success: true,
      mensaje: "Usuario registrado correctamente",
      usuario: nuevoUsuario,
    };
  }
}

// Instancia global
const authController = new AuthController();
