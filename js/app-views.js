// app-views.js - Vistas completas y funcionales del sistema
// Este archivo extiende app.js con todas las vistas implementadas

// Extender la clase App con vistas completas
App.prototype.renderClientes = function () {
  const contentArea = document.getElementById("content-area");
  const clientes = clienteController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <button class="btn btn-primary" onclick="app.mostrarFormularioCliente()">
                    <i class="fas fa-plus"></i> Nuevo Cliente
                </button>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Razón Social</th>
                            <th>CUIT</th>
                            <th>Email</th>
                            <th>Teléfono</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          clientes.length === 0
                            ? `
                            <tr><td colspan="5" class="text-center">No hay clientes registrados</td></tr>
                        `
                            : clientes
                                .map(
                                  (c) => `
                            <tr>
                                <td>${c.razonSocial}</td>
                                <td>${c.cuit}</td>
                                <td>${c.email}</td>
                                <td>${c.telefono}</td>
                                <td>
                                    <div class="actions">
                                        <button class="action-btn" onclick="app.editarCliente('${c.idCliente}')" title="Editar">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="action-btn" onclick="app.eliminarCliente('${c.idCliente}')" title="Eliminar">
                                            <i class="fas fa-trash"></i>
                                        </button>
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

        <!-- Modal Cliente -->
        <div id="modalCliente" class="modal">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3 class="modal-title" id="modalClienteTitulo">Nuevo Cliente</h3>
                    <button class="modal-close" onclick="app.cerrarModal('modalCliente')">&times;</button>
                </div>
                <form id="formCliente" onsubmit="app.guardarCliente(event)">
                    <div class="form-group">
                        <label class="form-label">Razón Social *</label>
                        <input type="text" id="clienteRazonSocial" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">CUIT (XX-XXXXXXXX-X) *</label>
                        <input type="text" id="clienteCuit" class="form-control" placeholder="20-12345678-9" required>
                        <div class="invalid-feedback"></div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" id="clienteEmail" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Teléfono</label>
                        <input type="tel" id="clienteTelefono" class="form-control">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Dirección</label>
                        <input type="text" id="clienteDireccion" class="form-control">
                    </div>
                    <input type="hidden" id="clienteId">
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="app.cerrarModal('modalCliente')">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};

App.prototype.mostrarFormularioCliente = function (idCliente = null) {
  const modal = document.getElementById("modalCliente");
  const form = document.getElementById("formCliente");
  form.reset();

  if (idCliente) {
    const cliente = clienteController.consultar(idCliente);
    document.getElementById("modalClienteTitulo").textContent =
      "Editar Cliente";
    document.getElementById("clienteId").value = cliente.idCliente;
    document.getElementById("clienteRazonSocial").value = cliente.razonSocial;
    document.getElementById("clienteCuit").value = cliente.cuit;
    document.getElementById("clienteEmail").value = cliente.email;
    document.getElementById("clienteTelefono").value = cliente.telefono;
    document.getElementById("clienteDireccion").value = cliente.direccion;
  } else {
    document.getElementById("modalClienteTitulo").textContent = "Nuevo Cliente";
    document.getElementById("clienteId").value = "";
  }

  modal.classList.add("show");
};

App.prototype.editarCliente = function (id) {
  this.mostrarFormularioCliente(id);
};

App.prototype.guardarCliente = function (event) {
  event.preventDefault();

  const datos = {
    razonSocial: document.getElementById("clienteRazonSocial").value,
    cuit: document.getElementById("clienteCuit").value,
    email: document.getElementById("clienteEmail").value,
    telefono: document.getElementById("clienteTelefono").value,
    direccion: document.getElementById("clienteDireccion").value,
  };

  const idCliente = document.getElementById("clienteId").value;
  let resultado;

  if (idCliente) {
    resultado = clienteController.modificar(idCliente, datos);
  } else {
    resultado = clienteController.crear(datos);
  }

  if (resultado.success) {
    Utils.mostrarNotificacion(resultado.mensaje, "success");
    this.cerrarModal("modalCliente");
    this.renderClientes();
  } else {
    Utils.mostrarNotificacion(resultado.mensaje, "danger");
  }
};

App.prototype.eliminarCliente = function (id) {
  if (confirm("¿Está seguro de eliminar este cliente?")) {
    const resultado = clienteController.eliminar(id);
    if (resultado.success) {
      Utils.mostrarNotificacion(resultado.mensaje, "success");
      this.renderClientes();
    } else {
      Utils.mostrarNotificacion(resultado.mensaje, "danger");
    }
  }
};

App.prototype.renderProyectos = function () {
  const contentArea = document.getElementById("content-area");
  const proyectos = proyectoController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <button class="btn btn-primary" onclick="app.mostrarFormularioProyecto()">
                    <i class="fas fa-plus"></i> Nuevo Proyecto
                </button>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Fecha Inicio</th>
                            <th>Estado</th>
                            <th>Consultores</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          proyectos.length === 0
                            ? `
                            <tr><td colspan="6" class="text-center">No hay proyectos</td></tr>
                        `
                            : proyectos
                                .map(
                                  (p) => `
                            <tr>
                                <td>${p.nombreProyecto}</td>
                                <td>${p.descripcion.substring(0, 50)}...</td>
                                <td>${Utils.formatearFecha(p.fechaInicio)}</td>
                                <td><span class="${Utils.getBadgeEstado(
                                  p.estado
                                )}">${Utils.getTextoEstado(
                                    p.estado
                                  )}</span></td>
                                <td>${p.consultores.length}</td>
                                <td>
                                    <div class="actions">
                                        <button class="action-btn" onclick="app.verProyecto('${
                                          p.idProyecto
                                        }')" title="Ver">
                                            <i class="fas fa-eye"></i>
                                        </button>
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

        <!-- Modal Proyecto -->
        <div id="modalProyecto" class="modal">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3 class="modal-title">Nuevo Proyecto</h3>
                    <button class="modal-close" onclick="app.cerrarModal('modalProyecto')">&times;</button>
                </div>
                <form id="formProyecto" onsubmit="app.guardarProyecto(event)">
                    <div class="form-group">
                        <label class="form-label">Solicitud Origen *</label>
                        <select id="proyectoSolicitud" class="form-control" required>
                            <option value="">Seleccione una solicitud aprobada</option>
                            ${solicitudController
                              .listar()
                              .filter(
                                (s) =>
                                  s.estado === EstadoSolicitud.APROBADA &&
                                  !s.proyectoAsignado
                              )
                              .map(
                                (s) => `
                                <option value="${
                                  s.idSolicitud
                                }">${s.descripcion.substring(0, 50)}</option>
                            `
                              )
                              .join("")}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nombre del Proyecto *</label>
                        <input type="text" id="proyectoNombre" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Descripción</label>
                        <textarea id="proyectoDescripcion" class="form-control" rows="3"></textarea>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="app.cerrarModal('modalProyecto')">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Crear Proyecto</button>
                    </div>
                </form>
            </div>
        </div>
    `;
};

App.prototype.mostrarFormularioProyecto = function () {
  const modal = document.getElementById("modalProyecto");
  document.getElementById("formProyecto").reset();
  modal.classList.add("show");
};

App.prototype.guardarProyecto = function (event) {
  event.preventDefault();

  const datos = {
    idSolicitudOrigen: document.getElementById("proyectoSolicitud").value,
    nombreProyecto: document.getElementById("proyectoNombre").value,
    descripcion: document.getElementById("proyectoDescripcion").value,
  };

  const resultado = proyectoController.crear(datos);

  if (resultado.success) {
    Utils.mostrarNotificacion(resultado.mensaje, "success");
    this.cerrarModal("modalProyecto");
    this.renderProyectos();
  } else {
    Utils.mostrarNotificacion(resultado.mensaje, "danger");
  }
};

App.prototype.verProyecto = function (id) {
  const proyecto = proyectoController.consultar(id);
  alert(
    `Proyecto: ${proyecto.nombreProyecto}\nEstado: ${proyecto.estado}\nConsultores: ${proyecto.consultores.length}`
  );
};

App.prototype.renderTareas = function () {
  const contentArea = document.getElementById("content-area");
  const tareas = tareaController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <button class="btn btn-primary" onclick="app.mostrarFormularioTarea()">
                    <i class="fas fa-plus"></i> Nueva Tarea
                </button>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Descripción</th>
                            <th>Proyecto</th>
                            <th>Consultor</th>
                            <th>Estado</th>
                            <th>Horas</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          tareas.length === 0
                            ? `
                            <tr><td colspan="6" class="text-center">No hay tareas</td></tr>
                        `
                            : tareas
                                .map((t) => {
                                  const proyecto = proyectoController.consultar(
                                    t.proyecto
                                  );
                                  return `
                            <tr>
                                <td>${t.descripcion}</td>
                                <td>${
                                  proyecto ? proyecto.nombreProyecto : "N/A"
                                }</td>
                                <td>${Utils.getNombreUsuario(
                                  t.consultorAsignado
                                )}</td>
                                <td><span class="${Utils.getBadgeEstado(
                                  t.estado
                                )}">${Utils.getTextoEstado(
                                    t.estado
                                  )}</span></td>
                                <td>${t.horasRegistradas || 0}h</td>
                                <td>
                                    <div class="actions">
                                        <button class="action-btn" onclick="app.registrarHoras('${
                                          t.idTarea
                                        }')" title="Registrar horas">
                                            <i class="fas fa-clock"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `;
                                })
                                .join("")
                        }
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

App.prototype.mostrarFormularioTarea = function () {
  alert(
    "Formulario de tarea: Seleccione primero un proyecto desde la vista de Proyectos"
  );
};

App.prototype.registrarHoras = function (idTarea) {
  const horas = prompt("¿Cuántas horas desea registrar?");
  if (horas && !isNaN(horas) && horas > 0) {
    const resultado = tareaController.registrarHoras(
      idTarea,
      parseFloat(horas)
    );
    if (resultado.success) {
      Utils.mostrarNotificacion(resultado.mensaje, "success");
      this.renderTareas();
    } else {
      Utils.mostrarNotificacion(resultado.mensaje, "danger");
    }
  }
};

App.prototype.renderReuniones = function () {
  const contentArea = document.getElementById("content-area");
  const reuniones = reunionController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Reuniones Programadas</h2>
            </div>
            
            <div class="dashboard-grid">
                ${
                  reuniones.length === 0
                    ? `
                    <div class="empty-state">
                        <div class="empty-state-icon"><i class="fas fa-calendar"></i></div>
                        <div class="empty-state-text">No hay reuniones programadas</div>
                    </div>
                `
                    : reuniones
                        .map(
                          (r) => `
                    <div class="card">
                        <div class="card-header">
                            <h4>${r.motivo}</h4>
                        </div>
                        <div class="card-body">
                            <p><i class="fas fa-calendar"></i> ${Utils.formatearFechaHora(
                              r.fechaHora
                            )}</p>
                            <p><i class="fas fa-map-marker-alt"></i> ${
                              r.lugar
                            }</p>
                            <p><i class="fas fa-users"></i> ${
                              r.participantes.length
                            } participantes</p>
                        </div>
                    </div>
                `
                        )
                        .join("")
                }
            </div>
        </div>
    `;
};

App.prototype.renderFacturas = function () {
  const contentArea = document.getElementById("content-area");
  const facturas = facturaController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <button class="btn btn-primary" onclick="app.generarFactura()">
                    <i class="fas fa-file-invoice"></i> Generar Factura
                </button>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Número</th>
                            <th>Proyecto</th>
                            <th>Monto</th>
                            <th>Fecha Emisión</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          facturas.length === 0
                            ? `
                            <tr><td colspan="6" class="text-center">No hay facturas generadas</td></tr>
                        `
                            : facturas
                                .map((f) => {
                                  const proyecto = proyectoController.consultar(
                                    f.proyecto
                                  );
                                  return `
                            <tr>
                                <td>${f.numeroFactura}</td>
                                <td>${
                                  proyecto ? proyecto.nombreProyecto : "N/A"
                                }</td>
                                <td>${Utils.formatearMoneda(f.monto)}</td>
                                <td>${Utils.formatearFecha(f.fechaEmision)}</td>
                                <td><span class="${Utils.getBadgeEstado(
                                  f.estado
                                )}">${Utils.getTextoEstado(
                                    f.estado
                                  )}</span></td>
                                <td>
                                    <div class="actions">
                                        <button class="action-btn" onclick="app.marcarPagada('${
                                          f.idFactura
                                        }')" title="Marcar como pagada">
                                            <i class="fas fa-check-circle"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `;
                                })
                                .join("")
                        }
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

App.prototype.generarFactura = function () {
  const proyectos = proyectoController
    .listar({ todos: true })
    .filter((p) => p.estado === EstadoProyecto.FINALIZADO);

  if (proyectos.length === 0) {
    Utils.mostrarNotificacion(
      "No hay proyectos finalizados para facturar",
      "warning"
    );
    return;
  }

  const seleccion = prompt(
    `Proyectos disponibles:\n${proyectos
      .map((p, i) => `${i + 1}. ${p.nombreProyecto}`)
      .join("\n")}\n\nIngrese el número del proyecto:`
  );

  if (seleccion && seleccion > 0 && seleccion <= proyectos.length) {
    const proyecto = proyectos[seleccion - 1];
    const resultado = facturaController.generar(proyecto.idProyecto);

    if (resultado.success) {
      Utils.mostrarNotificacion(
        resultado.mensaje +
          ` - Monto: ${Utils.formatearMoneda(resultado.factura.monto)}`,
        "success"
      );
      this.renderFacturas();
    } else {
      Utils.mostrarNotificacion(resultado.mensaje, "danger");
    }
  }
};

App.prototype.marcarPagada = function (id) {
  const resultado = facturaController.registrarPago(id);
  if (resultado.success) {
    Utils.mostrarNotificacion(resultado.mensaje, "success");
    this.renderFacturas();
  } else {
    Utils.mostrarNotificacion(resultado.mensaje, "danger");
  }
};

App.prototype.renderUsuarios = function () {
  const contentArea = document.getElementById("content-area");
  const usuarios = usuarioController.listar();

  contentArea.innerHTML = `
        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Gestión de Usuarios</h2>
            </div>
            
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Email</th>
                            <th>Rol</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${usuarios
                          .map(
                            (u) => `
                            <tr>
                                <td>${u.nombreUsuario}</td>
                                <td>${u.email}</td>
                                <td><span class="badge bg-info">${u.rol}</span></td>
                                <td><span class="badge bg-success">Activo</span></td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

App.prototype.renderReportes = function () {
  const contentArea = document.getElementById("content-area");
  const stats = facturaController.getEstadisticas();

  contentArea.innerHTML = `
        <div class="section">
            <h2 class="section-title">Reportes del Sistema</h2>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">${stats.total}</div>
                    <div class="stat-label">Total Facturas</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${Utils.formatearMoneda(
                      stats.montoPagado
                    )}</div>
                    <div class="stat-label">Monto Facturado</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${Utils.formatearMoneda(
                      stats.montoPendiente
                    )}</div>
                    <div class="stat-label">Pendiente de Cobro</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${stats.totalVencidas}</div>
                    <div class="stat-label">Facturas Vencidas</div>
                </div>
            </div>
        </div>
    `;
};

// Función auxiliar para cerrar modales
App.prototype.cerrarModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("show");
  }
};
