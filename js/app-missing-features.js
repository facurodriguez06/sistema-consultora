// app-missing-features.js - Funcionalidades faltantes implementadas

// Modal para configurar tarifas
App.prototype.modalNuevaTarifa = function () {
  const tipos = tipoServicioController.listar();

  const modal = `
        <div class="modal show">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>Nueva Configuración de Tarifas</h3>
                    <button onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form onsubmit="app.guardarTarifas(event)">
                    <div class="form-group">
                        <label class="form-label">Mes-Año *</label>
                        <input type="month" id="tarifa-mes" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tarifas por Tipo de Servicio</label>
                        ${tipos
                          .map(
                            (t) => `
                            <div class="mb-2">
                                <label>${t.nombre}</label>
                                <input type="number" class="form-control" data-tarifa-tipo="${t.idTipoServicio}" placeholder="Tarifa por hora" min="0" step="100">
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tarifa Multa Cancelación</label>
                        <input type="number" id="tarifa-multa" class="form-control" value="50000" min="0" step="1000">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tarifa Fija Mínima</label>
                        <input type="number" id="tarifa-minima" class="form-control" value="10000" min="0" step="1000">
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
  document.body.insertAdjacentHTML("beforeend", modal);
};

App.prototype.guardarTarifas = function (e) {
  e.preventDefault();

  const tipos = tipoServicioController.listar();
  const tarifasPorTipo = {};

  tipos.forEach((t) => {
    const input = document.querySelector(
      `[data-tarifa-tipo="${t.idTipoServicio}"]`
    );
    if (input && input.value && input.value > 0) {
      tarifasPorTipo[t.idTipoServicio] = parseFloat(input.value);
    }
  });

  const datos = {
    mesAnio: document.getElementById("tarifa-mes").value,
    tarifasPorTipo,
    tarifaMulta: parseFloat(document.getElementById("tarifa-multa").value),
    tarifaMinima: parseFloat(document.getElementById("tarifa-minima").value),
  };

  const result = configuracionTarifasController.crear(datos);
  if (result.success) {
    showSuccess(result.mensaje);
    document.querySelector(".modal").remove();
    this.renderTarifas();
  } else {
    showError(result.mensaje);
  }
};

// Notificar clientes sobre tarifas
App.prototype.notificarTarifas = function (mesAnio) {
  const result = configuracionTarifasController.notificarClientes(mesAnio);
  if (result.success) {
    showSuccess(result.mensaje);
    this.renderTarifas();
  } else {
    showError("Error al notificar clientes");
  }
};

// Función para cancelar convenio
App.prototype.cancelarConvenio = function (id) {
  if (
    confirm(
      "¿Está seguro de cancelar este convenio? Se aplicará la multa correspondiente si hay servicios en curso."
    )
  ) {
    const result = convenioController.cancelar(id);
    showSuccess(result.mensaje);
    this.renderConvenios();
  }
};
