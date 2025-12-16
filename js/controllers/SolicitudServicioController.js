// SolicitudServicioController.js - Gestión de Solicitudes de Servicio
// CU-002: Solicitar Servicio (Actor: CLIENTE)
// CRÍTICO: Asignación automática de consultor según menor carga horaria

class SolicitudServicioController {
  constructor() {
    this.storageKey = "solicitudesServicio";
  }

  // CRÍTICO: Crear solicitud de servicio con asignación automática
  crear(datos) {
    try {
      const {
        idConvenio,
        mesAnio,
        idTipoServicio,
        descripcionActividad,
        horasEstimadas,
      } = datos;

      // Validaciones
      if (
        !idConvenio ||
        !mesAnio ||
        !idTipoServicio ||
        !descripcionActividad ||
        !horasEstimadas
      ) {
        return { success: false, mensaje: "Todos los campos son obligatorios" };
      }

      // 1. Validar que el convenio esté vigente
      const convenio = convenioController.consultar(idConvenio);
      if (!convenio || !convenio.estaVigente()) {
        return { success: false, mensaje: "El convenio no está vigente" };
      }

      // 2. Validar que hay horas remanentes en el convenio para este tipo de servicio
      const validacion = this.validarHorasRemanentes(
        idConvenio,
        mesAnio,
        idTipoServicio,
        horasEstimadas
      );
      if (!validacion.success) {
        return validacion;
      }

      // 3. Buscar consultor con MENOR CARGA HORARIA para asignar automáticamente
      const asignacion = this.asignarConsultorAutomaticamente(
        mesAnio,
        idTipoServicio,
        horasEstimadas
      );
      if (!asignacion.success) {
        // Rechazar solicitud si no hay consultores disponibles
        const solicitudRechazada = this.crearSolicitudRechazada(
          datos,
          asignacion.mensaje
        );
        return {
          success: false,
          mensaje: asignacion.mensaje,
          solicitud: solicitudRechazada,
        };
      }

      // 4. Crear solicitud y asignarla automáticamente
      const solicitudes = StorageManager.get(this.storageKey);
      const idSolicitud = StorageManager.generateId("SOL");

      const solicitud = new SolicitudServicio(
        idSolicitud,
        idConvenio,
        mesAnio,
        idTipoServicio,
        descripcionActividad,
        horasEstimadas
      );

      // Asignar consultor automáticamente
      solicitud.asignar(asignacion.consultor.idConsultor);

      solicitudes.push(solicitud);
      StorageManager.save(this.storageKey, solicitudes);

      return {
        success: true,
        mensaje: `Servicio creado y asignado a ${asignacion.consultor.nombre}`,
        solicitud,
        consultor: asignacion.consultor,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error al crear solicitud: " + error.message,
      };
    }
  }

  // CRÍTICO: Asignar consultor con MENOR CARGA HORARIA
  asignarConsultorAutomaticamente(mesAnio, idTipoServicio, horasNecesarias) {
    try {
      // 1. Obtener consultores especializados en este tipo de servicio
      const consultores = consultorController.listar();
      const especializados = consultores.filter((c) =>
        c.puedeAtender(idTipoServicio)
      );

      if (especializados.length === 0) {
        return {
          success: false,
          mensaje: "No hay consultores especializados en este tipo de servicio",
        };
      }

      // 2. Calcular carga horaria de cada consultor en el mes
      const cargasHorarias = especializados.map((consultor) => {
        const disponibilidad =
          disponibilidadController.getDisponibilidadConsultorMes(
            consultor.idConsultor,
            mesAnio
          );

        if (!disponibilidad) {
          return { consultor, carga: Infinity, disponible: false };
        }

        const servicios = this.getServiciosConsultorMes(
          consultor.idConsultor,
          mesAnio
        );
        const horasAsignadas = disponibilidad.calcularHorasAsignadas(servicios);
        const horasDisponibles =
          disponibilidad.calcularHorasDisponibles(horasAsignadas);

        // Verificar si puede tomar más horas
        const puedeTomar = disponibilidad.puedeTomar(
          horasNecesarias,
          horasAsignadas
        );

        return {
          consultor,
          carga: horasAsignadas,
          disponible: puedeTomar,
          horasDisponibles,
        };
      });

      // 3. Filtrar solo los que tienen disponibilidad
      const disponibles = cargasHorarias.filter((c) => c.disponible);

      if (disponibles.length === 0) {
        return {
          success: false,
          mensaje:
            "No hay consultores con disponibilidad suficiente para este mes",
        };
      }

      // 4. Seleccionar el de MENOR CARGA HORARIA
      const seleccionado = disponibles.reduce((min, current) =>
        current.carga < min.carga ? current : min
      );

      return {
        success: true,
        consultor: seleccionado.consultor,
        carga: seleccionado.carga,
        horasDisponibles: seleccionado.horasDisponibles,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error en asignación: " + error.message,
      };
    }
  }

  // Validar horas remanentes en el convenio
  validarHorasRemanentes(idConvenio, mesAnio, idTipoServicio, horasNecesarias) {
    const convenio = convenioController.consultar(idConvenio);
    const horasMinimas = convenio.getHorasMinimasTipo(idTipoServicio);

    // Obtener servicios ya solicitados para este convenio/mes/tipo
    const serviciosExistentes = this.getServiciosConvenioMesTipo(
      idConvenio,
      mesAnio,
      idTipoServicio
    );
    const horasUsadas = serviciosExistentes.reduce(
      (total, s) => total + s.horasEstimadas,
      0
    );

    const horasRemanentes = horasMinimas - horasUsadas;

    if (horasRemanentes < horasNecesarias) {
      return {
        success: false,
        mensaje: `Horas insuficientes en el convenio. Remanentes: ${horasRemanentes}, Necesarias: ${horasNecesarias}`,
      };
    }

    return { success: true, horasRemanentes };
  }

  // Crear solicitud rechazada
  crearSolicitudRechazada(datos, motivo) {
    const solicitudes = StorageManager.get(this.storageKey);
    const idSolicitud = StorageManager.generateId("SOL");

    const solicitud = new SolicitudServicio(
      idSolicitud,
      datos.idConvenio,
      datos.mesAnio,
      datos.idTipoServicio,
      datos.descripcionActividad,
      datos.horasEstimadas
    );

    solicitud.rechazar(motivo);
    solicitudes.push(solicitud);
    StorageManager.save(this.storageKey, solicitudes);

    return solicitud;
  }

  // CU-003: Gestionar Servicio Asignado (Actor: CONSULTOR)
  iniciar(idSolicitud) {
    const solicitud = this.consultar(idSolicitud);
    if (solicitud && solicitud.iniciar()) {
      this.modificar(idSolicitud, solicitud);
      return { success: true, mensaje: "Servicio iniciado" };
    }
    return { success: false, mensaje: "No se puede iniciar el servicio" };
  }

  completar(idSolicitud, horasReales, justificacion) {
    const solicitud = this.consultar(idSolicitud);
    if (solicitud && solicitud.completar(horasReales, justificacion)) {
      this.modificar(idSolicitud, solicitud);
      return {
        success: true,
        mensaje: "Servicio completado. Esperando aprobación del cliente",
      };
    }
    return { success: false, mensaje: "No se puede completar el servicio" };
  }

  // CU-004: Aprobar/Rechazar Servicio (Actor: CLIENTE)
  aprobarPorCliente(idSolicitud) {
    const solicitud = this.consultar(idSolicitud);
    if (solicitud && solicitud.aprobarPorCliente()) {
      this.modificar(idSolicitud, solicitud);
      return {
        success: true,
        mensaje: "Servicio aprobado. Será incluido en la facturación",
      };
    }
    return { success: false, mensaje: "No se puede aprobar" };
  }

  rechazarPorCliente(idSolicitud, observaciones) {
    const solicitud = this.consultar(idSolicitud);
    if (solicitud && solicitud.rechazarPorCliente(observaciones)) {
      this.modificar(idSolicitud, solicitud);
      return {
        success: true,
        mensaje: "Servicio rechazado. No será facturado",
      };
    }
    return { success: false, mensaje: "No se puede rechazar" };
  }

  // CU-005: Supervisar Servicios (Actor: SOCIO)
  marcarRefinamiento(idSolicitud, requiere) {
    const solicitud = this.consultar(idSolicitud);
    if (solicitud && solicitud.marcarRefinamiento(requiere)) {
      this.modificar(idSolicitud, solicitud);
      const msg = requiere
        ? "Servicio marcado para refinamiento"
        : "Marca de refinamiento removida";
      return { success: true, mensaje: msg };
    }
    return { success: false, mensaje: "No se puede marcar refinamiento" };
  }

  // Métodos de consulta
  consultar(idSolicitud) {
    const solicitudes = StorageManager.get(this.storageKey);
    const sol = solicitudes.find((s) => s.idSolicitud === idSolicitud);
    return sol ? SolicitudServicio.fromJSON(sol) : null;
  }

  listar(filtros = {}) {
    let solicitudes = StorageManager.get(this.storageKey).map((s) =>
      SolicitudServicio.fromJSON(s)
    );

    if (filtros.idConvenio) {
      solicitudes = solicitudes.filter(
        (s) => s.idConvenio === filtros.idConvenio
      );
    }
    if (filtros.consultorAsignado) {
      solicitudes = solicitudes.filter(
        (s) => s.consultorAsignado === filtros.consultorAsignado
      );
    }
    if (filtros.mesAnio) {
      solicitudes = solicitudes.filter((s) => s.mesAnio === filtros.mesAnio);
    }
    if (filtros.estado) {
      solicitudes = solicitudes.filter((s) => s.estado === filtros.estado);
    }
    if (filtros.facturables) {
      solicitudes = solicitudes.filter((s) => s.esFacturable());
    }

    return solicitudes;
  }

  getServiciosConsultorMes(idConsultor, mesAnio) {
    return this.listar({ consultorAsignado: idConsultor, mesAnio });
  }

  getServiciosConvenio(idConvenio) {
    return this.listar({ idConvenio });
  }

  getServiciosConvenioMesTipo(idConvenio, mesAnio, idTipoServicio) {
    const solicitudes = this.listar({ idConvenio, mesAnio });
    return solicitudes.filter((s) => s.idTipoServicio === idTipoServicio);
  }

  modificar(idSolicitud, datos) {
    const solicitudes = StorageManager.get(this.storageKey);
    const index = solicitudes.findIndex((s) => s.idSolicitud === idSolicitud);

    if (index !== -1) {
      solicitudes[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, solicitudes);
      return { success: true, mensaje: "Solicitud actualizada" };
    }
    return { success: false, mensaje: "Solicitud no encontrada" };
  }
}

const solicitudServicioController = new SolicitudServicioController();
