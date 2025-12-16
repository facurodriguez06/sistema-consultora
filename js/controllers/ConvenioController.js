// ConvenioController.js - Gestión de Convenios Comerciales
// CU-001: Gestionar Convenio Comercial (Actor: Socio de Consultora)

class ConvenioController {
  constructor() {
    this.storageKey = "convenios";
  }

  // Crear convenio
  crear(datos) {
    try {
      const {
        idCliente,
        proyecto,
        fechaInicio,
        fechaFin,
        detalles,
        tarifaMulta,
        tarifaMinima,
      } = datos;

      // Validaciones
      if (
        !idCliente ||
        !proyecto ||
        !fechaInicio ||
        !fechaFin ||
        !detalles ||
        detalles.length === 0
      ) {
        return { success: false, mensaje: "Todos los campos son obligatorios" };
      }

      const convenios = StorageManager.get(this.storageKey);
      const idConvenio = StorageManager.generateId("CONV");

      const convenio = new Convenio(
        idConvenio,
        idCliente,
        proyecto,
        fechaInicio,
        fechaFin
      );
      convenio.tarifaMultaCancelacion = tarifaMulta || 0;
      convenio.tarifaFijaMinima = tarifaMinima || 0;

      // Agregar detalles de horas por tipo de servicio
      detalles.forEach((d) => {
        const detalle = new ConvenioDetalle(
          idConvenio,
          d.idTipoServicio,
          d.horasMinimasMensuales
        );
        convenio.agregarDetalle(detalle);
      });

      convenios.push(convenio);
      StorageManager.save(this.storageKey, convenios);

      // Agregar convenio al cliente
      const cliente = clienteController.consultar(idCliente);
      if (cliente) {
        cliente.agregarConvenio(idConvenio);
        clienteController.modificar(idCliente, cliente);
      }

      return {
        success: true,
        mensaje: "Convenio creado exitosamente",
        convenio,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error al crear convenio: " + error.message,
      };
    }
  }

  // CRÍTICO: Evaluar disponibilidad de consultores antes de aprobar
  evaluarDisponibilidad(idConvenio) {
    try {
      const convenio = this.consultar(idConvenio);
      if (!convenio) {
        return { success: false, mensaje: "Convenio no encontrado" };
      }

      const mesesConvenio = this.calcularMesesConvenio(
        convenio.fechaInicio,
        convenio.fechaFin
      );
      const consultores = consultorController.listar();
      const resultados = [];

      // Por cada tipo de servicio en el convenio
      for (const detalle of convenio.detalles) {
        const tipoServicio = tipoServicioController.consultar(
          detalle.idTipoServicio
        );
        const horasNecesarias = detalle.horasMinimasMensuales;

        // Consultores que pueden atender este tipo
        const consultoresEspecializados = consultores.filter((c) =>
          c.puedeAtender(detalle.idTipoServicio)
        );

        if (consultoresEspecializados.length === 0) {
          resultados.push({
            tipoServicio: tipoServicio.nombre,
            disponible: false,
            motivo: "No hay consultores especializados",
          });
          continue;
        }

        // Verificar disponibilidad en cada mes
        let disponibleTodosLosMeses = true;
        let hayDisponibilidadDeclarada = false;

        for (const mes of mesesConvenio) {
          const disponibilidadMes =
            disponibilidadController.getDisponibilidadMes(mes);

          // Si NO hay disponibilidad declarada para este mes, asumimos que SÍ estará disponible
          // (los consultores aún no han declarado disponibilidad para meses futuros)
          if (!disponibilidadMes || disponibilidadMes.length === 0) {
            console.log(
              `ℹ️ No hay disponibilidad declarada para ${mes}, asumiendo disponibilidad futura`
            );
            continue; // Asumimos disponible
          }

          hayDisponibilidadDeclarada = true;

          const horasDisponibles = this.calcularHorasDisponiblesTipo(
            disponibilidadMes,
            consultoresEspecializados,
            detalle.idTipoServicio
          );

          // Solo rechazamos si HAY disponibilidad declarada pero es INSUFICIENTE
          if (horasDisponibles < horasNecesarias) {
            disponibleTodosLosMeses = false;
            resultados.push({
              tipoServicio: tipoServicio.nombre,
              mes,
              disponible: false,
              motivo: `Insuficientes horas (necesarias: ${horasNecesarias}, disponibles: ${horasDisponibles})`,
            });
            break;
          }
        }

        if (disponibleTodosLosMeses) {
          resultados.push({
            tipoServicio: tipoServicio.nombre,
            disponible: true,
            motivo: hayDisponibilidadDeclarada
              ? "Horas suficientes"
              : "Disponibilidad futura asumida (aún no declarada)",
          });
        }
      }

      const todoDisponible = resultados.every((r) => r.disponible);

      return {
        success: true,
        disponible: todoDisponible,
        resultados,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error al evaluar disponibilidad: " + error.message,
      };
    }
  }

  calcularMesesConvenio(fechaInicio, fechaFin) {
    const meses = [];
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    let actual = new Date(inicio);
    while (actual <= fin) {
      const año = actual.getFullYear();
      const mes = String(actual.getMonth() + 1).padStart(2, "0");
      meses.push(`${año}-${mes}`);
      actual.setMonth(actual.getMonth() + 1);
    }

    return meses;
  }

  calcularHorasDisponiblesTipo(disponibilidades, consultores, idTipoServicio) {
    let total = 0;
    consultores.forEach((consultor) => {
      const disp = disponibilidades.find(
        (d) => d.idConsultor === consultor.idConsultor
      );
      if (disp) {
        const servicios = solicitudServicioController.getServiciosConsultorMes(
          consultor.idConsultor,
          disp.mesAnio
        );
        const horasAsignadas = disp.calcularHorasAsignadas(servicios);
        total += disp.calcularHorasDisponibles(horasAsignadas);
      }
    });
    return total;
  }

  // Cambiar estado de convenio
  enviarARevision(idConvenio) {
    const convenio = this.consultar(idConvenio);
    if (convenio && convenio.enviarARevision()) {
      this.modificar(idConvenio, convenio);
      return { success: true, mensaje: "Convenio enviado a revisión" };
    }
    return { success: false, mensaje: "No se puede enviar a revisión" };
  }

  aprobar(idConvenio) {
    // Primero evaluar disponibilidad
    const evaluacion = this.evaluarDisponibilidad(idConvenio);
    if (!evaluacion.disponible) {
      return {
        success: false,
        mensaje: "No hay disponibilidad suficiente de consultores",
        detalles: evaluacion.resultados,
      };
    }

    const convenio = this.consultar(idConvenio);
    if (convenio && convenio.aprobar()) {
      this.modificar(idConvenio, convenio);
      return { success: true, mensaje: "Convenio aprobado" };
    }
    return { success: false, mensaje: "No se puede aprobar" };
  }

  rechazar(idConvenio) {
    const convenio = this.consultar(idConvenio);
    if (convenio && convenio.rechazar()) {
      this.modificar(idConvenio, convenio);
      return { success: true, mensaje: "Convenio rechazado" };
    }
    return { success: false, mensaje: "No se puede rechazar" };
  }

  firmar(idConvenio) {
    const convenio = this.consultar(idConvenio);
    if (convenio && convenio.firmar()) {
      this.modificar(idConvenio, convenio);
      return { success: true, mensaje: "Convenio firmado y activado" };
    }
    return { success: false, mensaje: "No se puede firmar" };
  }

  cancelar(idConvenio) {
    const convenio = this.consultar(idConvenio);
    if (convenio && convenio.cancelar()) {
      this.modificar(idConvenio, convenio);

      // Generar factura con multa si ya hay servicios prestados
      const servicios =
        solicitudServicioController.getServiciosConvenio(idConvenio);
      if (servicios.length > 0) {
        // Aplicar multa
        const multa = convenio.tarifaMultaCancelacion;
        // TODO: Generar factura con multa
      }

      return { success: true, mensaje: "Convenio cancelado" };
    }
    return { success: false, mensaje: "No se puede cancelar" };
  }

  // CRUD básico
  consultar(idConvenio) {
    const convenios = StorageManager.get(this.storageKey);
    const conv = convenios.find((c) => c.idConvenio === idConvenio);
    return conv ? Convenio.fromJSON(conv) : null;
  }

  listar(filtros = {}) {
    let convenios = StorageManager.get(this.storageKey).map((c) =>
      Convenio.fromJSON(c)
    );

    if (filtros.idCliente) {
      convenios = convenios.filter((c) => c.idCliente === filtros.idCliente);
    }
    if (filtros.estado) {
      convenios = convenios.filter((c) => c.estado === filtros.estado);
    }
    if (filtros.vigentes) {
      convenios = convenios.filter((c) => c.estaVigente());
    }

    return convenios;
  }

  modificar(idConvenio, datos) {
    const convenios = StorageManager.get(this.storageKey);
    const index = convenios.findIndex((c) => c.idConvenio === idConvenio);

    if (index !== -1) {
      convenios[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, convenios);
      return { success: true, mensaje: "Convenio actualizado" };
    }
    return { success: false, mensaje: "Convenio no encontrado" };
  }
}

const convenioController = new ConvenioController();
