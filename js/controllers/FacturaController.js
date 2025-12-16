// FacturaController - Controlador de Gestión de Facturas (CU-007)
class FacturaController {
  constructor() {
    this.facturas = StorageManager.getFacturas();
  }

  // Generar factura desde proyecto (Diagrama de Secuencia)
  // Implementación del diagrama de secuencia "Generar Factura"
  generar(idProyecto) {
    // 1. Seleccionar proyecto para facturar
    const proyecto = proyectoController.consultar(idProyecto);

    if (!proyecto) {
      return {
        success: false,
        mensaje: "Proyecto no encontrado",
      };
    }

    // El proyecto debe estar finalizado para facturar
    if (proyecto.estado !== EstadoProyecto.FINALIZADO) {
      return {
        success: false,
        mensaje: "Solo se pueden facturar proyectos finalizados",
      };
    }

    // Verificar que no exista ya una factura para este proyecto
    if (
      this.facturas.find(
        (f) => f.proyecto === idProyecto && f.estado !== EstadoFactura.ANULADA
      )
    ) {
      return {
        success: false,
        mensaje: "El proyecto ya tiene una factura generada",
      };
    }

    // 2. Obtener datos de facturación del proyecto
    const datosFacturacion = proyecto.getDatosFacturacion();

    // 3-6. Crear factura (según diagrama de secuencia)
    const nuevaFactura = new Factura(
      StorageManager.generarId("FAC"),
      idProyecto,
      datosFacturacion.montoBase
    );

    // 7-9. Registrar en sistema de facturación (simulado)
    console.log("Registrando factura en sistema externo de facturación...");
    const confirmacionExterna = {
      registrado: true,
      timestamp: new Date().toISOString(),
      numeroFactura: nuevaFactura.numeroFactura,
    };

    // 10. Marcar como generada
    this.facturas.push(nuevaFactura);
    StorageManager.saveFacturas(this.facturas);

    return {
      success: true,
      mensaje: "Factura generada correctamente",
      factura: nuevaFactura,
      datosFacturacion: datosFacturacion,
      confirmacionExterna: confirmacionExterna,
    };
  }

  // Consultar factura
  consultar(idFactura) {
    return this.facturas.find((f) => f.idFactura === idFactura) || null;
  }

  // Listar facturas
  listar(filtros = {}) {
    let resultado = [...this.facturas];

    // Filtrar por estado
    if (filtros.estado) {
      resultado = resultado.filter((f) => f.estado === filtros.estado);
    }

    // Filtrar por proyecto
    if (filtros.idProyecto) {
      resultado = resultado.filter((f) => f.proyecto === filtros.idProyecto);
    }

    return resultado;
  }

  // Cambiar estado de factura
  cambiarEstado(idFactura, nuevoEstado) {
    const factura = this.facturas.find((f) => f.idFactura === idFactura);

    if (!factura) {
      return {
        success: false,
        mensaje: "Factura no encontrada",
      };
    }

    if (factura.cambiarEstado(nuevoEstado)) {
      StorageManager.saveFacturas(this.facturas);

      return {
        success: true,
        mensaje: `Estado cambiado a ${nuevoEstado}`,
        factura: factura,
      };
    }

    return {
      success: false,
      mensaje: `Transición inválida de ${factura.estado} a ${nuevoEstado}`,
    };
  }

  // Registrar pago de factura
  registrarPago(idFactura) {
    const factura = this.facturas.find((f) => f.idFactura === idFactura);

    if (!factura) {
      return {
        success: false,
        mensaje: "Factura no encontrada",
      };
    }

    if (factura.registrarPago()) {
      StorageManager.saveFacturas(this.facturas);

      return {
        success: true,
        mensaje: "Pago registrado correctamente",
        factura: factura,
      };
    }

    return {
      success: false,
      mensaje: "No se pudo registrar el pago",
    };
  }

  // Anular factura
  anular(idFactura) {
    const factura = this.facturas.find((f) => f.idFactura === idFactura);

    if (!factura) {
      return {
        success: false,
        mensaje: "Factura no encontrada",
      };
    }

    if (factura.anularFactura()) {
      StorageManager.saveFacturas(this.facturas);

      return {
        success: true,
        mensaje: "Factura anulada correctamente",
        factura: factura,
      };
    }

    return {
      success: false,
      mensaje: "No se pudo anular la factura",
    };
  }

  // Verificar vencimientos de todas las facturas
  verificarVencimientos() {
    let facturasVencidas = 0;

    this.facturas.forEach((factura) => {
      if (factura.verificarVencimiento()) {
        facturasVencidas++;
      }
    });

    if (facturasVencidas > 0) {
      StorageManager.saveFacturas(this.facturas);
    }

    return {
      facturasVencidas: facturasVencidas,
      mensaje: `${facturasVencidas} factura(s) marcada(s) como vencida(s)`,
    };
  }

  // Generar PDF de factura
  generarPDF(idFactura) {
    const factura = this.facturas.find((f) => f.idFactura === idFactura);

    if (!factura) {
      return {
        success: false,
        mensaje: "Factura no encontrada",
      };
    }

    const pdf = factura.generarFacturaPDF();

    return {
      success: true,
      mensaje: "PDF generado correctamente",
      pdf: pdf,
    };
  }

  // Enviar factura
  enviar(idFactura) {
    const factura = this.facturas.find((f) => f.idFactura === idFactura);

    if (!factura) {
      return {
        success: false,
        mensaje: "Factura no encontrada",
      };
    }

    const resultado = factura.enviarFactura();

    return {
      success: true,
      mensaje: "Factura enviada correctamente",
      ...resultado,
    };
  }

  // Obtener estadísticas de facturación
  getEstadisticas() {
    const total = this.facturas.length;
    const pendientes = this.facturas.filter(
      (f) => f.estado === EstadoFactura.PENDIENTE
    );
    const pagadas = this.facturas.filter(
      (f) => f.estado === EstadoFactura.PAGADA
    );
    const vencidas = this.facturas.filter(
      (f) => f.estado === EstadoFactura.VENCIDA
    );
    const anuladas = this.facturas.filter(
      (f) => f.estado === EstadoFactura.ANULADA
    );

    const montoPagado = pagadas.reduce((sum, f) => sum + f.monto, 0);
    const montoPendiente = pendientes.reduce((sum, f) => sum + f.monto, 0);
    const montoVencido = vencidas.reduce((sum, f) => sum + f.monto, 0);

    return {
      total: total,
      totalPendientes: pendientes.length,
      totalPagadas: pagadas.length,
      totalVencidas: vencidas.length,
      totalAnuladas: anuladas.length,
      montoPagado: montoPagado,
      montoPendiente: montoPendiente,
      montoVencido: montoVencido,
      montoTotal: montoPagado + montoPendiente,
    };
  }
}

// Instancia global
const facturaController = new FacturaController();
