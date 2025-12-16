// app-complete.js - Aplicación completa con todas las vistas por actor
class App {
  constructor() {
    this.currentView = "dashboard";
    this.usuario = null;
  }

  init() {
    StorageManager.inicializarDatosPrueba();
    this.setupLogin();
  }

  setupLogin() {
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value;
      const password = document.getElementById("login-password").value;

      const result = authController.login(username, password);

      if (result.success) {
        this.usuario = result.usuario;
        this.showDashboard();
      } else {
        showError("Credenciales inválidas");
      }
    });
  }

  showDashboard() {
    const loginPage = document.getElementById("login-page");
    const dashboard = document.getElementById("dashboard");

    // Ocultar login
    if (loginPage) {
      loginPage.classList.add("hidden");
      loginPage.style.display = "none";
    }

    // Mostrar dashboard (resetear completamente los estilos)
    if (dashboard) {
      dashboard.classList.remove("hidden");
      dashboard.style.display = "block"; // Resetear el display inline
    }

    document.getElementById("user-name").textContent =
      this.usuario.nombreUsuario;
    document.getElementById("user-role").textContent = this.usuario.rol;

    // Cargar vista según rol
    this.loadViewByRole();
  }

  loadViewByRole() {
    const content = document.getElementById("content");

    if (authController.isSocio()) {
      this.renderVistaSocio();
    } else if (authController.isConsultor()) {
      this.renderVistaConsultor();
    } else if (authController.isCliente()) {
      this.renderVistaCliente();
    }
  }

  // ====================
  // VISTA SOCIO
  // ====================
  renderVistaSocio() {
    const content = document.getElementById("content");
    content.textContent = ""; // Limpiar completamente antes de renderizar
    content.innerHTML = `
            <div class="tabs">
                <button class="tab-btn active" onclick="app.showTab('convenios',event)">Convenios</button>
                <button class="tab-btn" onclick="app.showTab('tipos-servicio', event)">Tipos de Servicio</button>
                <button class="tab-btn" onclick="app.showTab('consultores', event)">Consultores</button>
                <button class="tab-btn" onclick="app.showTab('clientes', event)">Clientes</button>
                <button class="tab-btn" onclick="app.showTab('servicios', event)">Supervisar Servicios</button>
                <button class="tab-btn" onclick="app.showTab('tarifas', event)">Tarifas</button>
                <button class="tab-btn" onclick="app.showTab('facturacion', event)">Facturación</button>
            </div>
            <div id="tab-content"></div>
        `;
    this.showTab("convenios");
  }

  showTab(tab, event) {
    const tabContent = document.getElementById("tab-content");

    // Actualizar botones activos
    document
      .querySelectorAll(".tab-btn")
      .forEach((btn) => btn.classList.remove("active"));
    if (event && event.target) {
      event.target.classList.add("active");
    } else {
      // Si no hay evento, activar el botón correspondiente
      const buttons = document.querySelectorAll(".tab-btn");
      buttons.forEach((btn) => {
        if (btn.textContent.includes(this.getTabName(tab))) {
          btn.classList.add("active");
        }
      });
    }

    switch (tab) {
      case "convenios":
        this.renderConvenios();
        break;
      case "tipos-servicio":
        this.renderTiposServicio();
        break;
      case "consultores":
        this.renderConsultores();
        break;
      case "clientes":
        this.renderClientesCRUD();
        break;
      case "servicios":
        this.renderSupervisionServicios();
        break;
      case "tarifas":
        this.renderTarifas();
        break;
      case "facturacion":
        this.renderFacturacion();
        break;
    }
  }

  getTabName(tab) {
    const names = {
      convenios: "Convenios",
      "tipos-servicio": "Tipos de Servicio",
      consultores: "Consultores",
      clientes: "Clientes",
      servicios: "Supervisar",
      tarifas: "Tarifas",
      facturacion: "Facturación",
    };
    return names[tab] || "";
  }

  renderConvenios() {
    const convenios = convenioController.listar();
    const tabContent = document.getElementById("tab-content");

    tabContent.innerHTML = `
            <div class="section">
                <div class="section-header">
                    <h2>Gestión de Convenios</h2>
                    <button class="btn btn-primary" onclick="app.modalNuevoConvenio()">
                        <i class="fas fa-plus"></i> Nuevo Convenio
                    </button>
                </div>

                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Cliente</th>
                                <th>Proyecto</th>
                                <th>Vigencia</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${
                              convenios.length === 0
                                ? `
                                <tr><td colspan="5" class="text-center">No hay convenios</td></tr>
                            `
                                : convenios
                                    .map((c) => {
                                      const cliente =
                                        clienteController.consultar(
                                          c.idCliente
                                        );
                                      return `
                                <tr>
                                    <td>${
                                      cliente ? cliente.razonSocial : "N/A"
                                    }</td>
                                    <td>${c.proyecto}</td>
                                    <td>${c.fechaInicio} a ${c.fechaFin}</td>
                                    <td><span class="badge bg-${this.getBadgeColor(
                                      c.estado
                                    )}">${c.estado}</span></td>
                                    <td>
                                        ${
                                          c.estado === EstadoConvenio.BORRADOR
                                            ? `
                                            <button class="btn btn-sm btn-primary" onclick="app.evaluarConvenio('${c.idConvenio}')">
                                                <i class="fas fa-check"></i> Enviar a Revisión
                                            </button>
                                        `
                                            : ""
                                        }
                                        ${
                                          c.estado ===
                                          EstadoConvenio.EN_REVISION
                                            ? `
                                            <button class="btn btn-sm btn-success" onclick="app.aprobarConvenio('${c.idConvenio}')">
                                                <i class="fas fa-thumbs-up"></i> Aprobar
                                            </button>
                                            <button class="btn btn-sm btn-danger" onclick="app.rechazarConvenio('${c.idConvenio}')">
                                                <i class="fas fa-thumbs-down"></i> Rechazar
                                            </button>
                                        `
                                            : ""
                                        }
                                        ${
                                          c.estado === EstadoConvenio.APROBADO
                                            ? `
                                            <button class="btn btn-sm btn-success" onclick="app.firmarConvenio('${c.idConvenio}')">
                                                <i class="fas fa-signature"></i> Firmar
                                            </button>
                                        `
                                            : ""
                                        }
                                        ${
                                          c.estado === EstadoConvenio.ACTIVO
                                            ? `
                                            <button class="btn btn-sm btn-warning" onclick="app.cancelarConvenio('${c.idConvenio}')">
                                                <i class="fas fa-ban"></i> Cancelar
                                            </button>
                                        `
                                            : ""
                                        }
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
  }

  modalNuevoConvenio() {
    const clientes = clienteController.listar();
    const tipos = tipoServicioController.listar();

    const modal = `
            <div class="modal show">
                <div class="modal-dialog">
                    <div class="modal-header">
                        <h3>Nuevo Convenio</h3>
                        <button onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <form onsubmit="app.guardarConvenio(event)">
                        <div class="form-group">
                            <label>Cliente *</label>
                            <select id="conv-cliente" class="form-control" required>
                                ${clientes
                                  .map(
                                    (c) =>
                                      `<option value="${c.idCliente}">${c.razonSocial}</option>`
                                  )
                                  .join("")}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Proyecto *</label>
                            <input type="text" id="conv-proyecto" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Fecha Inicio *</label>
                            <input type="date" id="conv-inicio" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Fecha Fin *</label>
                            <input type="date" id="conv-fin" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Horas mínimas por tipo de servicio</label>
                            ${tipos
                              .map(
                                (t) => `
                                <div class="mb-2">
                                    <label>${t.nombre}</label>
                                    <input type="number" class="form-control" data-tipo="${t.idTipoServicio}" placeholder="Horas mínimas mensuales">
                                </div>
                            `
                              )
                              .join("")}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Crear</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", modal);
  }

  guardarConvenio(e) {
    e.preventDefault();

    const tipos = tipoServicioController.listar();
    const detalles = [];

    tipos.forEach((t) => {
      const input = document.querySelector(`[data-tipo="${t.idTipoServicio}"]`);
      if (input && input.value && input.value > 0) {
        detalles.push({
          idTipoServicio: t.idTipoServicio,
          horasMinimasMensuales: parseFloat(input.value),
        });
      }
    });

    const datos = {
      idCliente: document.getElementById("conv-cliente").value,
      proyecto: document.getElementById("conv-proyecto").value,
      fechaInicio: document.getElementById("conv-inicio").value,
      fechaFin: document.getElementById("conv-fin").value,
      detalles,
      tarifaMulta: 50000,
      tarifaMinima: 10000,
    };

    const result = convenioController.crear(datos);
    if (result.success) {
      showSuccess(result.mensaje);
      document.querySelector(".modal").remove();
      this.renderConvenios();
    } else {
      showError(result.mensaje);
    }
  }

  evaluarConvenio(id) {
    const result = convenioController.enviarARevision(id);
    showSuccess(result.mensaje);
    this.renderConvenios();
  }

  aprobarConvenio(id) {
    const result = convenioController.aprobar(id);
    if (result.success) {
      showSuccess(result.mensaje);
      this.renderConvenios();
    } else {
      showError(result.mensaje);
    }
  }

  rechazarConvenio(id) {
    const result = convenioController.rechazar(id);
    showSuccess(result.mensaje);
    this.renderConvenios();
  }

  firmarConvenio(id) {
    const result = convenioController.firmar(id);
    showSuccess(result.mensaje);
    this.renderConvenios();
  }

  renderSupervisionServicios() {
    const servicios = solicitudServicioController.listar();
    const tabContent = document.getElementById("tab-content");

    tabContent.innerHTML = `
            <div class="section">
                <h2>Supervisión de Servicios</h2>
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Descripción</th>
                                <th>Consultor</th>
                                <th>Estado</th>
                                <th>Horas</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${servicios
                              .map((s) => {
                                const consultor = consultorController.consultar(
                                  s.consultorAsignado
                                );
                                return `
                                <tr>
                                    <td>${s.descripcionActividad.substring(
                                      0,
                                      50
                                    )}...</td>
                                    <td>${
                                      consultor
                                        ? consultor.nombre
                                        : "No asignado"
                                    }</td>
                                    <td><span class="badge">${
                                      s.estado
                                    }</span></td>
                                    <td>${
                                      s.horasReales || s.horasEstimadas
                                    }h</td>
                                    <td>
                                        ${
                                          s.estado === EstadoServicio.COMPLETADA
                                            ? `
                                            <button class="btn btn-sm btn-warning" onclick="app.marcarRefinamiento('${s.idSolicitud}')">
                                                Requiere Refinamiento
                                            </button>
                                        `
                                            : ""
                                        }
                                    </td>
                                </tr>
                            `;
                              })
                              .join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
  }

  marcarRefinamiento(id) {
    const result = solicitudServicioController.marcarRefinamiento(id, true);
    showSuccess(result.mensaje);
    this.renderSupervisionServicios();
  }

  renderTarifas() {
    const configs = configuracionTarifasController.listar();
    const tabContent = document.getElementById("tab-content");

    tabContent.innerHTML = `
            <div class="section">
                <div class="section-header">
                    <h2>Configuración de Tarifas</h2>
                    <button class="btn btn-primary" onclick="app.modalNuevaTarifa()">
                        <i class="fas fa-plus"></i> Nueva Configuración
                    </button>
                </div>
                <div class="dashboard-grid">
                    ${configs
                      .map(
                        (c) => `
                        <div class="card">
                            <div class="card-header">
                                <h4>Tarifas ${c.mesAnio}</h4>
                            </div>
                            <div class="card-body">
                                ${Object.keys(c.tarifasPorTipo)
                                  .map((idTipo) => {
                                    const tipo =
                                      tipoServicioController.consultar(idTipo);
                                    return `<p>${tipo?.nombre || idTipo}: $${
                                      c.tarifasPorTipo[idTipo]
                                    }</p>`;
                                  })
                                  .join("")}
                                <p><strong>Multa cancelación:</strong> $${
                                  c.tarifaMultaCancelacion
                                }</p>
                                <p><strong>Tarifa mínima:</strong> $${
                                  c.tarifaFijaMinima
                                }</p>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
        `;
  }

  renderFacturacion() {
    const facturas = facturacionController.listar();
    const tabContent = document.getElementById("tab-content");

    tabContent.innerHTML = `
            <div class="section">
                <div class="section-header">
                    <h2>Facturación</h2>
                    <button class="btn btn-success" onclick="app.ejecutarFacturacion()">
                        <i class="fas fa-file-invoice"></i> Ejecutar Proceso Mensual
                    </button>
                </div>
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Número</th>
                                <th>Cliente</th>
                                <th>Mes</th>
                                <th>Total</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${facturas
                              .map((f) => {
                                const cliente = clienteController.consultar(
                                  f.idCliente
                                );
                                return `
                                <tr>
                                    <td>${f.numeroFactura}</td>
                                    <td>${cliente?.razonSocial || "N/A"}</td>
                                    <td>${f.mesAnio}</td>
                                    <td>$${f.total.toFixed(2)}</td>
                                    <td><span class="badge">${
                                      f.estado
                                    }</span></td>
                                </tr>
                            `;
                              })
                              .join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
  }

  ejecutarFacturacion() {
    showPrompt("Mes-Año (YYYY-MM):", "", (mesAnio) => {
      const result = facturacionController.ejecutarProcesoMensual(mesAnio);
      if (result.success) {
        showSuccess(
          `✅ Facturación generada exitosamente.\n\nTotal de facturas creadas: ${result.facturas.length}`
        );
        this.renderFacturacion();
      } else {
        showError(result.mensaje);
      }
    });
  }

  // ====================
  // VISTA CLIENTE
  // ====================
  renderVistaCliente() {
    const content = document.getElementById("content");
    content.textContent = ""; // Limpiar completamente antes de renderizar
    const cliente = this.getClienteActual();

    if (!cliente) {
      content.innerHTML = "<p>Error: Cliente no encontrado</p>";
      return;
    }

    content.innerHTML = `
            <h2>Portal del Cliente: ${cliente.razonSocial}</h2>
            <div class="tabs">
                <button class="tab-btn active" onclick="app.showTabCliente('mis-convenios')">Mis Convenios</button>
                <button class="tab-btn" onclick="app.showTabCliente('solicitar')">Solicitar Servicio</button>
                <button class="tab-btn" onclick="app.showTabCliente('aprobar')">Aprobar Servicios</button>
                <button class="tab-btn" onclick="app.showTabCliente('facturas')">Facturas</button>
            </div>
            <div id="tab-content"></div>
        `;
    this.showTabCliente("mis-convenios");
  }

  getClienteActual() {
    // Buscar cliente asociado al usuario
    const clientes = clienteController.listar();
    return clientes.find((c) => c.email === this.usuario.email);
  }

  showTabCliente(tab) {
    const tabContent = document.getElementById("tab-content");
    const cliente = this.getClienteActual();

    // Actualizar botones activos
    document
      .querySelectorAll(".tab-btn")
      .forEach((btn) => btn.classList.remove("active"));

    // Encontrar y activar el botón correspondiente
    const tabButtons = document.querySelectorAll(".tab-btn");
    tabButtons.forEach((btn) => {
      const btnText = btn.textContent.toLowerCase();
      if (
        (tab === "mis-convenios" && btnText.includes("mis convenios")) ||
        (tab === "solicitar" && btnText.includes("solicitar")) ||
        (tab === "aprobar" && btnText.includes("aprobar")) ||
        (tab === "facturas" && btnText.includes("facturas"))
      ) {
        btn.classList.add("active");
      }
    });

    switch (tab) {
      case "mis-convenios":
        const convenios = convenioController.listar({
          idCliente: cliente.idCliente,
        });
        tabContent.innerHTML = `
                    <h3>Mis Convenios</h3>
                    <div class="dashboard-grid">
                        ${convenios
                          .map(
                            (c) => `
                            <div class="card">
                                <div class="card-header">
                                    <h4>${c.proyecto}</h4>
                                    <span class="badge">${c.estado}</span>
                                </div>
                                <div class="card-body">
                                    <p><strong>Vigencia:</strong> ${
                                      c.fechaInicio
                                    } a ${c.fechaFin}</p>
                                    <p><strong>Tipos de servicio:</strong></p>
                                    <ul>
                                        ${c.detalles
                                          .map((d) => {
                                            const tipo =
                                              tipoServicioController.consultar(
                                                d.idTipoServicio
                                              );
                                            return `<li>${tipo?.nombre}: ${d.horasMinimasMensuales}h/mes</li>`;
                                          })
                                          .join("")}
                                    </ul>
                                </div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                `;
        break;

      case "solicitar":
        const conveniosActivos = convenioController.listar({
          idCliente: cliente.idCliente,
          vigentes: true,
        });
        tabContent.innerHTML = `
                    <h3>Solicitar Servicio</h3>
                    ${
                      conveniosActivos.length === 0
                        ? "<p>No tiene convenios activos</p>"
                        : `
                        <form onsubmit="app.solicitarServicio(event)">
                            <div class="form-group">
                                <label>Convenio *</label>
                                <select id="sol-convenio" class="form-control" required onchange="app.cargarTiposConvenio()">
                                    <option value="">Seleccione...</option>
                                    ${conveniosActivos
                                      .map(
                                        (c) =>
                                          `<option value="${c.idConvenio}">${c.proyecto}</option>`
                                      )
                                      .join("")}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Tipo de Servicio *</label>
                                <select id="sol-tipo" class="form-control" required>
                                    <option value="">Primero selecciona un convenio</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Mes-Año *</label>
                                <input type="month" id="sol-mes" class="form-control" required value="${new Date()
                                  .toISOString()
                                  .substring(0, 7)}">
                            </div>
                            <div class="form-group">
                                <label>Descripción de la Actividad *</label>
                                <textarea id="sol-desc" class="form-control" rows="4" required></textarea>
                            </div>
                            <div class="form-group">
                                <label>Horas Estimadas *</label>
                                <input type="number" id="sol-horas" class="form-control" min="1" required>
                            </div>
                            <button type="submit" class="btn btn-primary w-100">Solicitar Servicio</button>
                        </form>
                    `
                    }
                `;

        // Auto-seleccionar primer convenio si solo hay uno
        if (conveniosActivos.length === 1) {
          setTimeout(() => {
            const select = document.getElementById("sol-convenio");
            if (select) {
              select.value = conveniosActivos[0].idConvenio;
              this.cargarTiposConvenio();
            }
          }, 100);
        }
        break;

      case "aprobar":
        const serviciosCompletados = solicitudServicioController
          .listar({ estado: EstadoServicio.COMPLETADA })
          .filter((s) => {
            const conv = convenioController.consultar(s.idConvenio);
            return conv && conv.idCliente === cliente.idCliente;
          });

        tabContent.innerHTML = `
                    <h3>Servicios Pendientes de Aprobación</h3>
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Descripción</th>
                                    <th>Consultor</th>
                                    <th>Horas</th>
                                    <th>Justificación</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${serviciosCompletados
                                  .map((s) => {
                                    const consultor =
                                      consultorController.consultar(
                                        s.consultorAsignado
                                      );
                                    return `
                                    <tr>
                                        <td>${s.descripcionActividad}</td>
                                        <td>${consultor?.nombre}</td>
                                        <td>${s.horasReales}h</td>
                                        <td>${
                                          s.justificacionAlcance?.substring(
                                            0,
                                            100
                                          ) || "Sin justificación"
                                        }...</td>
                                        <td>
                                            <button class="btn btn-sm btn-success" onclick="app.aprobarServicio('${
                                              s.idSolicitud
                                            }')">Aprobar</button>
                                            <button class="btn btn-sm btn-danger" onclick="app.rechazarServicio('${
                                              s.idSolicitud
                                            }')">Rechazar</button>
                                        </td>
                                    </tr>
                                `;
                                  })
                                  .join("")}
                            </tbody>
                        </table>
                    </div>
                `;
        break;

      case "facturas":
        const facturas = facturacionController.listar({
          idCliente: cliente.idCliente,
        });
        tabContent.innerHTML = `
                    <h3>Mis Facturas</h3>
                    <div class="dashboard-grid">
                        ${facturas
                          .map(
                            (f) => `
                            <div class="card">
                                <div class="card-header">
                                    <h4>${f.numeroFactura}</h4>
                                    <span class="badge">${f.estado}</span>
                                </div>
                                <div class="card-body">
                                    <p><strong>Periodo:</strong> ${
                                      f.mesAnio
                                    }</p>
                                    <p><strong>Servicios:</strong> ${
                                      f.servicios.length
                                    }</p>
                                    <p><strong>Total:</strong> $${f.total.toFixed(
                                      2
                                    )}</p>
                                    <p class="small">Vence: ${f.fechaVencimiento?.substring(
                                      0,
                                      10
                                    )}</p>
                                </div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                `;
        break;
    }
  }

  cargarTiposConvenio() {
    const convId = document.getElementById("sol-convenio").value;
    const conv = convenioController.consultar(convId);
    const selectTipo = document.getElementById("sol-tipo");

    selectTipo.innerHTML = '<option value="">Seleccione...</option>';
    if (conv) {
      conv.detalles.forEach((d) => {
        const tipo = tipoServicioController.consultar(d.idTipoServicio);
        selectTipo.innerHTML += `<option value="${d.idTipoServicio}">${tipo?.nombre}</option>`;
      });
    }
  }

  solicitarServicio(e) {
    e.preventDefault();

    const datos = {
      idConvenio: document.getElementById("sol-convenio").value,
      mesAnio: document.getElementById("sol-mes").value,
      idTipoServicio: document.getElementById("sol-tipo").value,
      descripcionActividad: document.getElementById("sol-desc").value,
      horasEstimadas: parseFloat(document.getElementById("sol-horas").value),
    };

    const result = solicitudServicioController.crear(datos);
    if (result.success) {
      showSuccess(`${result.mensaje}. Asignado a: ${result.consultor?.nombre}`);
      e.target.reset();
      this.showTabCliente("mis-convenios");
    } else {
      showError(result.mensaje);
    }
  }

  aprobarServicio(id) {
    const result = solicitudServicioController.aprobarPorCliente(id);
    showSuccess(result.mensaje);
    this.showTabCliente("aprobar");
  }

  rechazarServicio(id) {
    showPrompt("Observaciones:", "", (obs) => {
      const result = solicitudServicioController.rechazarPorCliente(id, obs);
      showSuccess(result.mensaje);
      this.showTabCliente("aprobar");
    });
  }

  // ====================
  // VISTA CONSULTOR
  // ====================
  renderVistaConsultor() {
    const content = document.getElementById("content");
    content.textContent = ""; // Limpiar completamente antes de renderizar
    const consultor = consultorController.consultar(this.usuario.idUsuario);

    content.innerHTML = `
            <h2>Portal del Consultor: ${consultor.nombre}</h2>
            <div class="tabs">
                <button class="tab-btn active" onclick="app.showTabConsultor('mis-servicios')">Mis Servicios</button>
                <button class="tab-btn" onclick="app.showTabConsultor('disponibilidad')">Disponibilidad</button>
                <button class="tab-btn" onclick="app.showTabConsultor('especialidades')">Especialidades</button>
            </div>
            <div id="tab-content"></div>
        `;
    this.showTabConsultor("mis-servicios");
  }

  showTabConsultor(tab) {
    const tabContent = document.getElementById("tab-content");
    const consultor = consultorController.consultar(this.usuario.idUsuario);

    // Actualizar botones activos
    document
      .querySelectorAll(".tab-btn")
      .forEach((btn) => btn.classList.remove("active"));

    // Encontrar y activar el botón correspondiente
    const tabButtons = document.querySelectorAll(".tab-btn");
    tabButtons.forEach((btn) => {
      const btnText = btn.textContent.toLowerCase();
      if (
        (tab === "mis-servicios" && btnText.includes("mis servicios")) ||
        (tab === "disponibilidad" && btnText.includes("disponibilidad")) ||
        (tab === "especialidades" && btnText.includes("especialidades"))
      ) {
        btn.classList.add("active");
      }
    });

    switch (tab) {
      case "mis-servicios":
        const servicios = solicitudServicioController.listar({
          consultorAsignado: consultor.idConsultor,
        });
        tabContent.innerHTML = `
                    <h3>Mis Servicios Asignados</h3>
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Descripción</th>
                                    <th>Mes</th>
                                    <th>Horas Est.</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${servicios
                                  .map(
                                    (s) => `
                                    <tr>
                                        <td>${s.descripcionActividad}</td>
                                        <td>${s.mesAnio}</td>
                                        <td>${s.horasEstimadas}h</td>
                                        <td><span class="badge">${
                                          s.estado
                                        }</span></td>
                                        <td>
                                            ${
                                              s.estado ===
                                              EstadoServicio.ASIGNADA
                                                ? `
                                                <button class="btn btn-sm btn-primary" onclick="app.iniciarServicio('${s.idSolicitud}')">Iniciar</button>
                                            `
                                                : ""
                                            }
                                            ${
                                              s.estado ===
                                              EstadoServicio.EN_PROGRESO
                                                ? `
                                                <button class="btn btn-sm btn-success" onclick="app.completarServicio('${s.idSolicitud}')">Completar</button>
                                            `
                                                : ""
                                            }
                                        </td>
                                    </tr>
                                `
                                  )
                                  .join("")}
                            </tbody>
                        </table>
                    </div>
                `;
        break;

      case "disponibilidad":
        const disponibilidades = disponibilidadController.listar({
          idConsultor: consultor.idConsultor,
        });
        tabContent.innerHTML = `
                    <h3>Mi Disponibilidad</h3>
                    <button class="btn btn-primary mb-3" onclick="app.agregarDisponibilidad()">Agregar Mes</button>
                    <div class="dashboard-grid">
                        ${disponibilidades
                          .map(
                            (d) => `
                            <div class="card">
                                <div class="card-header">
                                    <h4>${d.mesAnio}</h4>
                                </div>
                                <div class="card-body">
                                    <p><strong>Horas mínimas:</strong> ${d.horasMinimas}h</p>
                                    <p><strong>Horas máximas:</strong> ${d.horasMaximas}h</p>
                                </div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                `;
        break;

      case "especialidades":
        const tipos = tipoServicioController.listar();
        tabContent.innerHTML = `
                    <h3>Mis Especialidades</h3>
                    <div class="card">
                        <div class="card-body">
                            ${tipos
                              .map(
                                (t) => `
                                <div class="form-check">
                                    <input type="checkbox" class="form-check-input" id="esp-${
                                      t.idTipoServicio
                                    }" 
                                        ${
                                          consultor.especialidades.includes(
                                            t.idTipoServicio
                                          )
                                            ? "checked"
                                            : ""
                                        }
                                        onchange="app.toggleEspecialidad('${
                                          t.idTipoServicio
                                        }', this.checked)">
                                    <label class="form-check-label" for="esp-${
                                      t.idTipoServicio
                                    }">${t.nombre}</label>
                                </div>
                            `
                              )
                              .join("")}
                        </div>
                    </div>
                `;
        break;
    }
  }

  iniciarServicio(id) {
    const result = solicitudServicioController.iniciar(id);
    showSuccess(result.mensaje);
    this.showTabConsultor("mis-servicios");
  }

  completarServicio(id) {
    showPrompt("Horas reales trabajadas:", "", (horas) => {
      showPrompt("Justificación del alcance:", "", (justificacion) => {
        const result = solicitudServicioController.completar(
          id,
          parseFloat(horas),
          justificacion
        );
        showSuccess(result.mensaje);
        this.showTabConsultor("mis-servicios");
      });
    });
  }

  agregarDisponibilidad() {
    showPrompt("Mes-Año (YYYY-MM):", "", (mes) => {
      showPrompt("Horas mínimas:", "", (min) => {
        showPrompt("Horas máximas:", "", (max) => {
          const result = disponibilidadController.crear({
            consultorId: this.usuario.idUsuario,
            mesAnio: mes,
            horasMinimas: parseFloat(min),
            horasMaximas: parseFloat(max),
          });
          showSuccess(result.mensaje);
          this.showTabConsultor("disponibilidad");
        });
      });
    });
  }

  toggleEspecialidad(idTipo, agregar) {
    console.log("🔧 toggleEspecialidad (Consultor view) called:", {
      idTipo,
      agregar,
      usuarioId: this.usuario.idUsuario,
    });

    const consultor = consultorController.consultar(this.usuario.idUsuario);
    console.log("👤 Consultor encontrado:", consultor);

    if (agregar) {
      console.log("➕ Agregando especialidad:", idTipo);
      const result = consultorController.agregarEspecialidad(
        consultor.idConsultor,
        idTipo
      );
      console.log("✅ Resultado agregar:", result);
    } else {
      console.log("➖ Removiendo especialidad:", idTipo);
      const result = consultorController.removerEspecialidad(
        consultor.idConsultor,
        idTipo
      );
      console.log("✅ Resultado remover:", result);
    }

    // Verificar que se guardó
    const consultorActualizado = consultorController.consultar(
      this.usuario.idUsuario
    );
    console.log(
      "📋 Especialidades actualizadas:",
      consultorActualizado.especialidades
    );
  }

  getBadgeColor(estado) {
    const colores = {
      [EstadoConvenio.BORRADOR]: "secondary",
      [EstadoConvenio.EN_REVISION]: "warning",
      [EstadoConvenio.APROBADO]: "info",
      [EstadoConvenio.ACTIVO]: "success",
      [EstadoConvenio.RECHAZADO]: "danger",
      [EstadoConvenio.FINALIZADO]: "dark",
      [EstadoConvenio.CANCELADO]: "danger",
    };
    return colores[estado] || "secondary";
  }

  logout() {
    // Cerrar sesión
    authController.logout();

    // Resetear view
    this.usuario = null;

    // Limpiar completamente el contenido del dashboard
    const content = document.getElementById("content");
    if (content) {
      content.innerHTML = "";
      content.textContent = "";
    }

    const tabContent = document.getElementById("tab-content");
    if (tabContent) {
      tabContent.innerHTML = "";
      tabContent.textContent = "";
    }

    // Mostrar login y ocultar dashboard
    const loginPage = document.getElementById("login-page");
    const dashboard = document.getElementById("dashboard");

    if (loginPage) {
      loginPage.classList.remove("hidden");
      loginPage.style.display = "flex";
    }

    if (dashboard) {
      dashboard.classList.add("hidden");
      dashboard.style.display = "none";
    }

    // Limpiar formulario
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.reset();
    }

    // Asegurar que los inputs sean visibles y habilitados
    const usernameInput = document.getElementById("login-username");
    const passwordInput = document.getElementById("login-password");

    if (usernameInput) {
      usernameInput.style.display = "";
      usernameInput.disabled = false;
      usernameInput.value = "";
    }

    if (passwordInput) {
      passwordInput.style.display = "";
      passwordInput.disabled = false;
      passwordInput.value = "";
    }

    console.log("✅ Sesión cerrada correctamente");
  }
}

const app = new App();
document.addEventListener("DOMContentLoaded", () => app.init());
