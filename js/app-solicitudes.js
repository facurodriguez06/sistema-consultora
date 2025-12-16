// app-views.js - PARTE 2: Vista de Solicitudes con funcionalidad completa

// Implementar vista de Solicitudes con modal funcional
App.prototype.renderSolicitudes = function () {
  const contentArea = document.getElementById("content-area");
  const solicitudes = solicitudController.listar();
  const clientes = clienteController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <button class="btn btn-primary" onclick="app.mostrarFormularioSolicitud()">
                    <i class="fas fa-plus"></i> Nueva Solicitud
                </button>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Descripción</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          solicitudes.length === 0
                            ? `
                            <tr><td colspan="6" class="text-center">No hay solicitudes</td></tr>
                        `
                            : solicitudes
                                .map(
                                  (s) => `
                            <tr>
                                <td>${s.idSolicitud.substring(0, 8)}</td>
                                <td>${s.descripcion.substring(0, 50)}${
                                    s.descripcion.length > 50 ? "..." : ""
                                  }</td>
                                <td>${Utils.getNombreCliente(s.idCliente)}</td>
                                <td>${Utils.formatearFecha(
                                  s.fechaCreacion
                                )}</td>
                                <td><span class="${Utils.getBadgeEstado(
                                  s.estado
                                )}">${Utils.getTextoEstado(
                                    s.estado
                                  )}</span></td>
                                <td>
                                    <div class="actions">
                                        <button class="action-btn" onclick="app.verDetalleSolicitud('${
                                          s.idSolicitud
                                        }')" title="Ver detalle">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        ${
                                          authController.isAdmin() ||
                                          authController.isConsultor()
                                            ? `
                                            <button class="action-btn" onclick="app.cambiarEstadoSolicitud('${s.idSolicitud}')" title="Cambiar estado">
                                                <i class="fas fa-sync-alt"></i>
                                            </button>
                                        `
                                            : ""
                                        }
                                    </div>
                                </td>
                            </tr>
                        `
                                )
                                .join("")
                        }
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Modal Nueva Solicitud -->
        <div id="modalSolicitud" class="modal">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3 class="modal-title">Nueva Solicitud de Servicio</h3>
                    <button class="modal-close" onclick="app.cerrarModal('modalSolicitud')">&times;</button>
                </div>
                <form id="formSolicitud" onsubmit="app.guardarSolicitud(event)">
                    <div class="form-group">
                        <label class="form-label">Cliente *</label>
                        <select id="solicitudCliente" class="form-control" required>
                            <option value="">Seleccione un cliente</option>
                            ${clientes
                              .map(
                                (c) => `
                                <option value="${c.idCliente}">${c.razonSocial}</option>
                            `
                              )
                              .join("")}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Descripción del Servicio *</label>
                        <textarea id="solicitudDescripcion" class="form-control" rows="4" required 
                            placeholder="Describa el servicio que necesita..."></textarea>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="app.cerrarModal('modalSolicitud')">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Crear Solicitud</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Detalle Solicitud -->
        <div id="modalDetalleSolicitud" class="modal">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3 class="modal-title">Detalle de Solicitud</h3>
                    <button class="modal-close" onclick="app.cerrarModal('modalDetalleSolicitud')">&times;</button>
                </div>
                <div id="detalleSolicitudContent" class="card-body">
                    <!-- Se llena dinámicamente -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="app.cerrarModal('modalDetalleSolicitud')">Cerrar</button>
                </div>
            </div>
        </div>
    `;
};

App.prototype.mostrarFormularioSolicitud = function () {
  const modal = document.getElementById("modalSolicitud");
  document.getElementById("formSolicitud").reset();
  modal.classList.add("show");
};

App.prototype.guardarSolicitud = function (event) {
  event.preventDefault();

  const datos = {
    idCliente: document.getElementById("solicitudCliente").value,
    descripcion: document.getElementById("solicitudDescripcion").value,
  };

  const resultado = solicitudController.crear(datos);

  if (resultado.success) {
    Utils.mostrarNotificacion(resultado.mensaje, "success");
    this.cerrarModal("modalSolicitud");
    this.renderSolicitudes();
  } else {
    Utils.mostrarNotificacion(resultado.mensaje, "danger");
  }
};

App.prototype.verDetalleSolicitud = function (id) {
  const solicitud = solicitudController.consultar(id);
  if (!solicitud) return;

  const cliente = clienteController.consultar(solicitud.idCliente);
  const detalle = document.getElementById("detalleSolicitudContent");

  detalle.innerHTML = `
        <div class="form-group">
            <label class="form-label">ID de Solicitud:</label>
            <p>${solicitud.idSolicitud}</p>
        </div>
        <div class="form-group">
            <label class="form-label">Cliente:</label>
            <p>${cliente ? cliente.razonSocial : "N/A"}</p>
        </div>
        <div class="form-group">
            <label class="form-label">Estado:</label>
            <p><span class="${Utils.getBadgeEstado(
              solicitud.estado
            )}">${Utils.getTextoEstado(solicitud.estado)}</span></p>
        </div>
        <div class="form-group">
            <label class="form-label">Fecha de Creación:</label>
            <p>${Utils.formatearFecha(solicitud.fechaCreacion)}</p>
        </div>
        <div class="form-group">
            <label class="form-label">Descripción:</label>
            <p>${solicitud.descripcion}</p>
        </div>
    `;

  document.getElementById("modalDetalleSolicitud").classList.add("show");
};

App.prototype.cambiarEstadoSolicitud = function (id) {
  const solicitud = solicitudController.consultar(id);
  if (!solicitud) return;

  const opciones = {
    [EstadoSolicitud.NUEVA]: "Evaluar (pasar a EN_EVALUACION)",
    [EstadoSolicitud.EN_EVALUACION]: "Aprobar / Rechazar",
    [EstadoSolicitud.APROBADA]: "Crear Proyecto",
    [EstadoSolicitud.EN_PROGRESO]: "Completar",
    default: "No se puede cambiar",
  };

  let mensaje = `Estado actual: ${solicitud.estado}\n\nSeleccione acción:\n`;

  if (solicitud.estado === EstadoSolicitud.NUEVA) {
    if (confirm(mensaje + "1. Evaluar solicitud")) {
      const resultado = solicitudController.evaluar(id);
      this.mostrarResultado(resultado);
    }
  } else if (solicitud.estado === EstadoSolicitud.EN_EVALUACION) {
    const decision = prompt(
      mensaje + "1. Aprobar\n2. Rechazar\n\nIngrese 1 o 2:"
    );
    if (decision === "1") {
      const resultado = solicitudController.aprobar(id);
      this.mostrarResultado(resultado);
    } else if (decision === "2") {
      const resultado = solicitudController.rechazar(id);
      this.mostrarResultado(resultado);
    }
  } else if (solicitud.estado === EstadoSolicitud.APROBADA) {
    alert(
      'Para crear un proyecto, vaya a la sección "Proyectos" y seleccione esta solicitud'
    );
  }
};

App.prototype.mostrarResultado = function (resultado) {
  if (resultado.success) {
    Utils.mostrarNotificacion(resultado.mensaje, "success");
    this.renderSolicitudes();
  } else {
    Utils.mostrarNotificacion(resultado.mensaje, "danger");
  }
};

// Sobrescribir los métodos placeholder del app.js original
App.prototype.showNuevaSolicitudModal = function () {
  this.mostrarFormularioSolicitud();
};

App.prototype.verSolicitud = function (id) {
  this.verDetalleSolicitud(id);
};
