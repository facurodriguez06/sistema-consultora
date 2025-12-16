// Estados de Factura
const EstadoFactura = {
  PENDIENTE: "PENDIENTE",
  ENVIADA: "ENVIADA",
  PAGADA: "PAGADA",
  VENCIDA: "VENCIDA",
  ANULADA: "ANULADA",
};

// Factura.js - UNA factura por cliente por mes
class Factura {
  constructor(idFactura, idCliente, mesAnio) {
    this.idFactura = idFactura;
    this.numeroFactura = this.generarNumero();
    this.idCliente = idCliente;
    this.mesAnio = mesAnio; // "2025-03"
    this.servicios = []; // IDs de SolicitudServicio aprobadas
    this.subtotales = {}; // Map: idConvenio -> subtotal
    this.multas = 0;
    this.tarifasMinimas = 0;
    this.total = 0;
    this.estado = EstadoFactura.PENDIENTE;
    this.fechaGeneracion = new Date().toISOString();
    this.fechaEnvio = null;
    this.fechaPago = null;
    this.fechaVencimiento = this.calcularVencimiento();
  }

  generarNumero() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const timestamp = Date.now();
    return `FC-${año}${mes}-${timestamp}`;
  }

  calcularVencimiento() {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 30); // 30 días
    return fecha.toISOString();
  }

  // Agregar servicio facturable
  agregarServicio(idSolicitud) {
    if (!this.servicios.includes(idSolicitud)) {
      this.servicios.push(idSolicitud);
      return true;
    }
    return false;
  }

  // Calcular subtotal por convenio
  calcularSubtotalConvenio(idConvenio, serviciosConvenio, tarifas) {
    let subtotal = 0;
    serviciosConvenio.forEach((s) => {
      const tarifa = tarifas.getTarifaTipo(s.idTipoServicio);
      subtotal += s.horasReales * tarifa;
    });
    this.subtotales[idConvenio] = subtotal;
    return subtotal;
  }

  // Agregar multa por cancelación
  agregarMulta(monto) {
    this.multas += monto;
    this.recalcularTotal();
  }

  // Agregar tarifa mínima por consumo bajo
  agregarTarifaMinima(monto) {
    this.tarifasMinimas += monto;
    this.recalcularTotal();
  }

  // Recalcular total
  recalcularTotal() {
    const sumaSubtotales = Object.values(this.subtotales).reduce(
      (a, b) => a + b,
      0
    );
    this.total = sumaSubtotales + this.multas + this.tarifasMinimas;
  }

  // Transiciones de estado
  enviar() {
    if (this.estado === EstadoFactura.PENDIENTE) {
      this.estado = EstadoFactura.ENVIADA;
      this.fechaEnvio = new Date().toISOString();
      return true;
    }
    return false;
  }

  registrarPago(monto, metodoPago) {
    if (
      this.estado === EstadoFactura.ENVIADA ||
      this.estado === EstadoFactura.VENCIDA
    ) {
      this.estado = EstadoFactura.PAGADA;
      this.fechaPago = new Date().toISOString();
      this.montoPagado = monto;
      this.metodoPago = metodoPago;
      return true;
    }
    return false;
  }

  marcarVencida() {
    if (this.estado === EstadoFactura.ENVIADA) {
      const hoy = new Date();
      const vencimiento = new Date(this.fechaVencimiento);
      if (hoy > vencimiento) {
        this.estado = EstadoFactura.VENCIDA;
        return true;
      }
    }
    return false;
  }

  anular() {
    if (this.estado !== EstadoFactura.PAGADA) {
      this.estado = EstadoFactura.ANULADA;
      this.fechaAnulacion = new Date().toISOString();
      return true;
    }
    return false;
  }

  static fromJSON(json) {
    return Object.assign(new Factura(), json);
  }

  toJSON() {
    return {
      idFactura: this.idFactura,
      numeroFactura: this.numeroFactura,
      idCliente: this.idCliente,
      mesAnio: this.mesAnio,
      servicios: this.servicios,
      subtotales: this.subtotales,
      multas: this.multas,
      tarifasMinimas: this.tarifasMinimas,
      total: this.total,
      estado: this.estado,
      fechaGeneracion: this.fechaGeneracion,
      fechaEnvio: this.fechaEnvio,
      fechaPago: this.fechaPago,
      fechaVencimiento: this.fechaVencimiento,
      montoPagado: this.montoPagado,
      metodoPago: this.metodoPago,
      fechaAnulacion: this.fechaAnulacion,
    };
  }
}

// ProcesoFacturacion.js - Proceso mensual de facturación automatizado
const EstadoProcesoFacturacion = {
  EN_PROCESO: "EN_PROCESO",
  COMPLETADO: "COMPLETADO",
  ANULADO: "ANULADO",
};

class ProcesoFacturacion {
  constructor(idProceso, mesAnio) {
    this.idProceso = idProceso;
    this.mesAnio = mesAnio;
    this.estado = EstadoProcesoFacturacion.EN_PROCESO;
    this.facturas = []; // IDs de facturas generadas
    this.fechaEjecucion = new Date().toISOString();
    this.fechaCompletado = null;
  }

  agregarFactura(idFactura) {
    if (!this.facturas.includes(idFactura)) {
      this.facturas.push(idFactura);
      return true;
    }
    return false;
  }

  completar() {
    if (this.estado === EstadoProcesoFacturacion.EN_PROCESO) {
      this.estado = EstadoProcesoFacturacion.COMPLETADO;
      this.fechaCompletado = new Date().toISOString();
      return true;
    }
    return false;
  }

  anular() {
    if (this.estado === EstadoProcesoFacturacion.COMPLETADO) {
      this.estado = EstadoProcesoFacturacion.ANULADO;
      this.fechaAnulacion = new Date().toISOString();
      return true;
    }
    return false;
  }

  static fromJSON(json) {
    return Object.assign(new ProcesoFacturacion(), json);
  }

  toJSON() {
    return {
      idProceso: this.idProceso,
      mesAnio: this.mesAnio,
      estado: this.estado,
      facturas: this.facturas,
      fechaEjecucion: this.fechaEjecucion,
      fechaCompletado: this.fechaCompletado,
      fechaAnulacion: this.fechaAnulacion,
    };
  }
}
