// UsuarioController - Controlador de Gestión de Usuarios (CU-008)
class UsuarioController {
  constructor() {
    this.usuarios = StorageManager.getUsuarios();
  }

  // Crear usuario (solo Admin) - Flujo Principal CU-008
  crear(datos) {
    // Solo administradores pueden crear usuarios
    if (!authController.isAdmin()) {
      return {
        success: false,
        mensaje: "Solo los administradores pueden crear usuarios",
      };
    }

    // Delegar al AuthController
    return authController.registrarUsuario(datos);
  }

  // Modificar usuario
  modificar(idUsuario, datos) {
    // Solo administradores pueden modificar usuarios
    if (!authController.isAdmin()) {
      return {
        success: false,
        mensaje: "Solo los administradores pueden modificar usuarios",
      };
    }

    const usuario = this.usuarios.find((u) => u.idUsuario === idUsuario);

    if (!usuario) {
      return {
        success: false,
        mensaje: "Usuario no encontrado",
      };
    }

    // Actualizar datos basicos
    if (datos.email && Validaciones.validarEmail(datos.email)) {
      usuario.email = datos.email;
    }

    // Actualizar datos específicos según el tipo
    if (usuario.rol === Rol.CONSULTOR) {
      if (datos.especialidad) usuario.especialidad = datos.especialidad;
      if (datos.nivelExperiencia)
        usuario.nivelExperiencia = datos.nivelExperiencia;
    } else if (usuario.rol === Rol.SOLICITANTE) {
      if (datos.empresa) usuario.empresa = datos.empresa;
      if (datos.telefono) usuario.telefono = datos.telefono;
    }

    // Si se proporciona nueva contraseña
    if (
      datos.contrasenia &&
      Validaciones.validarContrasenia(datos.contrasenia)
    ) {
      usuario.modificarContrasenia(datos.contrasenia);
    }

    StorageManager.saveUsuarios(this.usuarios);

    return {
      success: true,
      mensaje: "Usuario modificado correctamente",
      usuario: usuario,
    };
  }

  // Eliminar usuario
  eliminar(idUsuario) {
    // Solo administradores pueden eliminar usuarios
    if (!authController.isAdmin()) {
      return {
        success: false,
        mensaje: "Solo los administradores pueden eliminar usuarios",
      };
    }

    // No se puede eliminar a sí mismo
    const usuarioActual = authController.getCurrentUser();
    if (usuarioActual && usuarioActual.idUsuario === idUsuario) {
      return {
        success: false,
        mensaje: "No puede eliminar su propio usuario",
      };
    }

    const usuario = this.usuarios.find((u) => u.idUsuario === idUsuario);

    if (!usuario) {
      return {
        success: false,
        mensaje: "Usuario no encontrado",
      };
    }

    // Verificar si tiene actividad asociada
    if (usuario.rol === Rol.CONSULTOR) {
      const proyectos = StorageManager.getProyectos();
      const tieneProyectos = proyectos.some((p) =>
        p.consultores.includes(idUsuario)
      );

      if (tieneProyectos) {
        return {
          success: false,
          mensaje: "No se puede eliminar un consultor con proyectos asignados",
        };
      }
    }

    const index = this.usuarios.findIndex((u) => u.idUsuario === idUsuario);
    this.usuarios.splice(index, 1);
    StorageManager.saveUsuarios(this.usuarios);

    return {
      success: true,
      mensaje: "Usuario eliminado correctamente",
    };
  }

  // Consultar usuario
  consultar(idUsuario) {
    return this.usuarios.find((u) => u.idUsuario === idUsuario) || null;
  }

  // Listar usuarios
  listar(filtros = {}) {
    let resultado = [...this.usuarios];

    // Filtrar por rol
    if (filtros.rol) {
      resultado = resultado.filter((u) => u.rol === filtros.rol);
    }

    return resultado;
  }

  // Obtener consultores disponibles
  getConsultoresDisponibles() {
    return this.usuarios.filter((u) => u.rol === Rol.CONSULTOR);
  }

  // Obtener solicitantes
  getSolicitantes() {
    return this.usuarios.filter((u) => u.rol === Rol.SOLICITANTE);
  }

  // Obtener estadísticas de usuario
  getEstadisticas(idUsuario) {
    const usuario = this.consultar(idUsuario);

    if (!usuario) {
      return null;
    }

    if (usuario.rol === Rol.CONSULTOR) {
      const proyectos = StorageManager.getProyectos().filter((p) =>
        p.consultores.includes(idUsuario)
      );
      const tareas = StorageManager.getTareas().filter(
        (t) => t.consultorAsignado === idUsuario
      );
      const horasTotales = tareas.reduce(
        (sum, t) => sum + (t.horasRegistradas || 0),
        0
      );

      return {
        tipo: "Consultor",
        proyectosActivos: proyectos.filter(
          (p) => p.estado === EstadoProyecto.EN_EJECUCION
        ).length,
        totalProyectos: proyectos.length,
        tareasAsignadas: tareas.length,
        tareasCompletadas: tareas.filter(
          (t) => t.estado === EstadoTarea.COMPLETADA
        ).length,
        horasTotales: horasTotales,
      };
    } else if (usuario.rol === Rol.SOLICITANTE) {
      const solicitudes = StorageManager.getSolicitudes().filter(
        (s) => s.idSolicitante === idUsuario
      );

      return {
        tipo: "Solicitante",
        totalSolicitudes: solicitudes.length,
        solicitudesActivas: solicitudes.filter(
          (s) => s.estado === EstadoSolicitud.EN_PROGRESO
        ).length,
        solicitudesCompletadas: solicitudes.filter(
          (s) => s.estado === EstadoSolicitud.COMPLETADA
        ).length,
      };
    }

    return {
      tipo: "Administrador",
    };
  }
}

// Instancia global
const usuarioController = new UsuarioController();
