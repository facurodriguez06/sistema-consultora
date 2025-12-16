// FacturacionController.js - Proceso de Facturación Mensual Automatizado
// CU-007: Proceso de Facturación Mensual (Actor: Sistema - automatizado)
// UNA FACTURA POR CLIENTE POR MES

class FacturacionController {
  constructor() {
    this.storageKeyFacturas = "facturas";
    this.storageKeyProcesos = "procesosFacturacion";
  }

  // CRÍTICO: Ejecutar proceso de facturación mensual
  // Se ejecuta el último día hábil de cada mes
  ejecutarProcesoMensual(mesAnio) {
    try {
      // Verificar que no exista ya un proceso para este mes
      const procesoExistente = this.consultarProceso(mesAnio);
      if (
        procesoExistente &&
        procesoExistente.estado !== EstadoProcesoFacturacion.ANULADO
      ) {
        return {
          success: false,
          mensaje: "Ya existe un proceso de facturación para este mes",
        };
      }

      const procesos = StorageManager.get(this.storageKeyProcesos);
      const idProceso = StorageManager.generateId("PROC");
      const proceso = new ProcesoFacturacion(idProceso, mesAnio);

      // 1. Obtener todos los clientes con convenios activos
      const clientes = this.getClientesConServiciosFacturables(mesAnio);

      const facturasGeneradas = [];

      // 2. Por cada cliente, generar UNA factura del mes
      for (const cliente of clientes) {
        const facturaCliente = this.generarFacturaCliente(
          cliente.idCliente,
          mesAnio
        );

        if (facturaCliente.success) {
          facturasGeneradas.push(facturaCliente.factura);
          proceso.agregarFactura(facturaCliente.factura.idFactura);

          // 3. Enviar factura por email (simulado)
          this.enviarFacturaPorEmail(facturaCliente.factura, cliente);
        }
      }

      // 4. Completar proceso
      proceso.completar();
      procesos.push(proceso);
      StorageManager.save(this.storageKeyProcesos, procesos);

      return {
        success: true,
        mensaje: `Proceso de facturación completado. ${facturasGeneradas.length} facturas generadas`,
        proceso,
        facturas: facturasGeneradas,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error en proceso de facturación: " + error.message,
      };
    }
  }

  // Generar factura para un cliente específico
  generarFacturaCliente(idCliente, mesAnio) {
    try {
      const facturas = StorageManager.get(this.storageKeyFacturas);

      // Verificar que no exista ya una factura para este cliente/mes
      const facturaExistente = facturas.find(
        (f) =>
          f.idCliente === idCliente &&
          f.mesAnio === mesAnio &&
          f.estado !== EstadoFactura.ANULADA
      );

      if (facturaExistente) {
        return {
          success: false,
          mensaje: "Ya existe una factura para este cliente en este mes",
        };
      }

      // 1. Crear factura
      const idFactura = StorageManager.generateId("FACT");
      const factura = new Factura(idFactura, idCliente, mesAnio);

      // 2. Obtener servicios aprobados por el cliente en este mes
      const serviciosAprobados = solicitudServicioController
        .listar({
          estado: EstadoServicio.APROBADA_CLIENTE,
          mesAnio,
        })
        .filter((s) => {
          const convenio = convenioController.consultar(s.idConvenio);
          return convenio && convenio.idCliente === idCliente;
        });

      if (serviciosAprobados.length === 0) {
        return {
          success: false,
          mensaje: "No hay servicios aprobados para facturar",
        };
      }

      // 3. Agregar servicios a la factura
      serviciosAprobados.forEach((s) => factura.agregarServicio(s.idSolicitud));

      // 4. Obtener tarifas del mes
      const tarifas = configuracionTarifasController.consultar(mesAnio);
      if (!tarifas) {
        return {
          success: false,
          mensaje: "No hay configuración de tarifas para este mes",
        };
      }

      // 5. Calcular subtotales por convenio
      const conveniosCliente = [
        ...new Set(serviciosAprobados.map((s) => s.idConvenio)),
      ];

      for (const idConvenio of conveniosCliente) {
        const serviciosConvenio = serviciosAprobados.filter(
          (s) => s.idConvenio === idConvenio
        );
        factura.calcularSubtotalConvenio(
          idConvenio,
          serviciosConvenio,
          tarifas
        );

        // 6. Verificar si se consumieron las horas mínimas
        const convenio = convenioController.consultar(idConvenio);
        const verificacion = this.verificarHorasMinimas(
          convenio,
          serviciosConvenio,
          mesAnio
        );

        if (verificacion.aplicarTarifaMinima) {
          factura.agregarTarifaMinima(tarifas.tarifaFijaMinima);
        }
      }

      // 7. Verificar cancelaciones de convenios con multa
      const cancelados = convenioController.listar({
        idCliente,
        estado: EstadoConvenio.CANCELADO,
      });

      cancelados.forEach((conv) => {
        if (this.debAplicarMulta(conv, mesAnio)) {
          factura.agregarMulta(conv.tarifaMultaCancelacion);
        }
      });

      // 8. Recalcular total
      factura.recalcularTotal();

      // 9. Guardar factura
      facturas.push(factura);
      StorageManager.save(this.storageKeyFacturas, facturas);

      return {
        success: true,
        mensaje: `Factura generada. Total: $${factura.total}`,
        factura,
      };
    } catch (error) {
      return {
        success: false,
        mensaje: "Error al generar factura: " + error.message,
      };
    }
  }

  // Verificar si se consumieron las horas mínimas comprometidas
  verificarHorasMinimas(convenio, servicios, mesAnio) {
    const tiposServicio = [...new Set(servicios.map((s) => s.idTipoServicio))];

    for (const idTipo of tiposServicio) {
      const horasMinimas = convenio.getHorasMinimasTipo(idTipo);
      const horasConsumidas = servicios
        .filter((s) => s.idTipoServicio === idTipo)
        .reduce((total, s) => total + s.horasReales, 0);

      if (horasConsumidas < horasMinimas) {
        return {
          aplicarTarifaMinima: true,
          diferencia: horasMinimas - horasConsumidas,
        };
      }
    }

    return { aplicarTarifaMinima: false };
  }

  // Verificar si se debe aplicar multa por cancelación
  debeAplicarMulta(convenio, mesAnio) {
    if (!convenio.fechaCancelacion) return false;

    const [añoCancelacion, mesCancelacion] = convenio.fechaCancelacion
      .substring(0, 7)
      .split("-");
    const mesAnioCancel = `${añoCancelacion}-${mesCancelacion}`;

    // Aplicar multa si se canceló en este mes y ya había servicios
    return mesAnioCancel === mesAnio;
  }

  // Enviar factura por em ail (simulado)
  enviarFacturaPorEmail(factura, cliente) {
    console.log(
      `📧 Enviando factura ${factura.numeroFactura} a ${cliente.email}`
    );
    factura.enviar();
    this.modificar(factura.idFactura, factura);
    return true;
  }

  // Obtener clientes con servicios facturables en el mes
  getClientesConServiciosFacturables(mesAnio) {
    const servicios = solicitudServicioController.listar({
      estado: EstadoServicio.APROBADA_CLIENTE,
      mesAnio,
    });

    const clientesIds = [
      ...new Set(
        servicios.map((s) => {
          const convenio = convenioController.consultar(s.idConvenio);
          return convenio ? convenio.idCliente : null;
        })
      ),
    ].filter((id) => id !== null);

    return clientesIds.map((id) => clienteController.consultar(id));
  }

  // CU-008: Anular proceso de facturación
  anularProceso(mesAnio) {
    const proceso = this.consultarProceso(mesAnio);
    if (!proceso) {
      return { success: false, mensaje: "Proceso no encontrado" };
    }

    if (proceso.anular()) {
      // Anular todas las facturas del proceso
      proceso.facturas.forEach((idFactura) => {
        const factura = this.consultar(idFactura);
        if (factura) {
          factura.anular();
          this.modificar(idFactura, factura);
        }
      });

      this.modificarProceso(proceso.idProceso, proceso);
      return {
        success: true,
        mensaje:
          "Proceso de facturación anulado. Los servicios pueden ser re-facturados",
      };
    }

    return { success: false, mensaje: "No se puede anular el proceso" };
  }

  // Registrar pago de factura
  registrarPago(idFactura, monto, metodoPago) {
    const factura = this.consultar(idFactura);
    if (factura && factura.registrarPago(monto, metodoPago)) {
      this.modificar(idFactura, factura);
      return { success: true, mensaje: "Pago registrado exitosamente" };
    }
    return { success: false, mensaje: "No se pudo registrar el pago" };
  }

  // Verificar facturas vencidas
  verificarVencimientos() {
    const facturas = this.listar({ estado: EstadoFactura.ENVIADA });
    let vencidas = 0;

    facturas.forEach((factura) => {
      if (factura.marcarVencida()) {
        this.modificar(factura.idFactura, factura);
        vencidas++;
      }
    });

    return { vencidas };
  }

  // CRUD
  consultar(idFactura) {
    const facturas = StorageManager.get(this.storageKeyFacturas);
    const fact = facturas.find((f) => f.idFactura === idFactura);
    return fact ? Factura.fromJSON(fact) : null;
  }

  consultarProceso(mesAnio) {
    const procesos = StorageManager.get(this.storageKeyProcesos);
    const proc = procesos.find(
      (p) =>
        p.mesAnio === mesAnio && p.estado !== EstadoProcesoFacturacion.ANULADO
    );
    return proc ? ProcesoFacturacion.fromJSON(proc) : null;
  }

  listar(filtros = {}) {
    let facturas = StorageManager.get(this.storageKeyFacturas).map((f) =>
      Factura.fromJSON(f)
    );

    if (filtros.idCliente) {
      facturas = facturas.filter((f) => f.idCliente === filtros.idCliente);
    }
    if (filtros.mesAnio) {
      facturas = facturas.filter((f) => f.mesAnio === filtros.mesAnio);
    }
    if (filtros.estado) {
      facturas = facturas.filter((f) => f.estado === filtros.estado);
    }

    return facturas;
  }

  modificar(idFactura, datos) {
    const facturas = StorageManager.get(this.storageKeyFacturas);
    const index = facturas.findIndex((f) => f.idFactura === idFactura);

    if (index !== -1) {
      facturas[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKeyFacturas, facturas);
      return { success: true };
    }
    return { success: false };
  }

  modificarProceso(idProceso, datos) {
    const procesos = StorageManager.get(this.storageKeyProcesos);
    const index = procesos.findIndex((p) => p.idProceso === idProceso);

    if (index !== -1) {
      procesos[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKeyProcesos, procesos);
      return { success: true };
    }
    return { success: false };
  }
}

const facturacionController = new FacturacionController();
