// app.js - Inicialización y enrutamiento de la aplicación
class App {
  constructor() {
    this.currentView = "dashboard";
    this.usuario = null;
  }

  // Inicializar la aplicación
  init() {
    // Inicializar datos de prueba si es necesario
    StorageManager.inicializarDatosPrueba();

    // Verificar vencimientos de facturas al iniciar
    facturaController.verificarVencimientos();

    // Verificar si hay sesión activa
    this.usuario = authController.getCurrentUser();

    if (this.usuario) {
      this.showDashboard();
    } else {
      this.showLogin();
    }
  }

  // Mostrar login
  showLogin() {
    document.getElementById("app-container").classList.add("login-mode");
    document.getElementById("sidebar").classList.add("hidden");
    document.getElementById("main-content").classList.add("hidden");
    document.getElementById("login-page").classList.remove("hidden");

    // Event listener para login
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleLogin();
    });
  }

  // Manejar login
  handleLogin() {
    const nombreUsuario = document.getElementById("login-username").value;
    const contrasenia = document.getElementById("login-password").value;

    const resultado = authController.login(nombreUsuario, contrasenia);

    if (resultado.success) {
      this.usuario = resultado.usuario;
      Utils.mostrarNotificacion("Sesión iniciada correctamente", "success");
      this.showDashboard();
    } else {
      Utils.mostrarNotificacion(resultado.mensaje, "danger");
    }
  }

  // Mostrar dashboard
  showDashboard() {
    document.getElementById("app-container").classList.remove("login-mode");
    document.getElementById("login-page").classList.add("hidden");
    document.getElementById("sidebar").classList.remove("hidden");
    document.getElementById("main-content").classList.remove("hidden");
    document.getElementById("sidebar-toggle").classList.remove("hidden");

    // Actualizar información de usuario
    this.updateUserInfo();

    // Configurar menú de navegación
    this.setupMenuItems();

    // Configurar sidebar responsive
    this.setupResponsiveSidebar();

    // Cargar vista inicial
    this.loadView("dashboard");
  }

  // Configurar sidebar responsive para mobile
  setupResponsiveSidebar() {
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebar-toggle");
    const sidebarOverlay = document.getElementById("sidebar-overlay");

    // Toggle sidebar en mobile
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      if (sidebar.classList.contains("open")) {
        sidebarOverlay.style.display = "block";
      } else {
        sidebarOverlay.style.display = "none";
      }
    });

    // Cerrar sidebar al hacer click en overlay
    sidebarOverlay.addEventListener("click", () => {
      sidebar.classList.remove("open");
      sidebarOverlay.style.display = "none";
    });

    // Cerrar sidebar al seleccionar un item en mobile
    const menuLinks = document.querySelectorAll(".sidebar-menu-link");
    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 575) {
          sidebar.classList.remove("open");
          sidebarOverlay.style.display = "none";
        }
      });
    });
  }

  // Actualizar información de usuario en sidebar
  updateUserInfo() {
    const userAvatar = document.getElementById("user-avatar");
    const userName = document.getElementById("user-name");
    const userRole = document.getElementById("user-role");

    if (this.usuario) {
      userAvatar.textContent = this.usuario.nombreUsuario
        .substring(0, 2)
        .toUpperCase();
      userName.textContent = this.usuario.nombreUsuario;
      userRole.textContent = this.usuario.rol;
    }
  }

  // Configurar items del menú según rol
  setupMenuItems() {
    const menuItems = document.querySelectorAll(".sidebar-menu-link");

    menuItems.forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const view = item.getAttribute("data-view");
        this.loadView(view);

        // Actualizar activo
        menuItems.forEach((i) => i.classList.remove("active"));
        item.classList.add("active");
      });

      // Ocultar/mostrar según rol
      const requiredRole = item.getAttribute("data-role");
      if (
        requiredRole &&
        this.usuario.rol !== requiredRole &&
        requiredRole !== "all"
      ) {
        item.parentElement.classList.add("hidden");
      }
    });

    // Logout button
    document.getElementById("logout-btn").addEventListener("click", () => {
      this.handleLogout();
    });
  }

  // Cargar vista
  loadView(viewName) {
    this.currentView = viewName;
    const contentArea = document.getElementById("content-area");

    // Actualizar título
    const titles = {
      dashboard: "Dashboard",
      solicitudes: "Solicitudes de Servicio",
      clientes: "Gestión de Clientes",
      proyectos: "Gestión de Proyectos",
      tareas: "Gestión de Tareas",
      reuniones: "Reuniones",
      facturas: "Facturación",
      usuarios: "Gestión de Usuarios",
      reportes: "Reportes",
    };

    document.getElementById("page-title").textContent =
      titles[viewName] || "Dashboard";

    // Cargar contenido según la vista
    switch (viewName) {
      case "dashboard":
        this.renderDashboard();
        break;
      case "solicitudes":
        this.renderSolicitudes();
        break;
      case "clientes":
        this.renderClientes();
        break;
      case "proyectos":
        this.renderProyectos();
        break;
      case "tareas":
        this.renderTareas();
        break;
      case "reuniones":
        this.renderReuniones();
        break;
      case "facturas":
        this.renderFacturas();
        break;
      case "usuarios":
        this.renderUsuarios();
        break;
      case "reportes":
        this.renderReportes();
        break;
      default:
        this.renderDashboard();
    }
  }

  // Renderizar Dashboard
  renderDashboard() {
    const contentArea = document.getElementById("content-area");

    let stats = {};

    if (this.usuario.rol === Rol.ADMINISTRADOR) {
      const solicitudes = solicitudController.listar();
      const proyectos = proyectoController.listar({ todos: true });
      const usuarios = usuarioController.listar();
      const facturasStats = facturaController.getEstadisticas();

      stats = {
        totalSolicitudes: solicitudes.length,
        solicitudesActivas: solicitudes.filter(
          (s) => s.estado === EstadoSolicitud.EN_PROGRESO
        ).length,
        totalProyectos: proyectos.length,
        proyectosActivos: proyectos.filter(
          (p) => p.estado === EstadoProyecto.EN_EJECUCION
        ).length,
        totalUsuarios: usuarios.length,
        facturasPendientes: facturasStats.totalPendientes,
        montoFacturado: facturasStats.montoPagado,
      };
    } else if (this.usuario.rol === Rol.CONSULTOR) {
      const estadisticas = usuarioController.getEstadisticas(
        this.usuario.idUsuario
      );
      stats = estadisticas || {};
    } else if (this.usuario.rol === Rol.SOLICITANTE) {
      const estadisticas = usuarioController.getEstadisticas(
        this.usuario.idUsuario
      );
      stats = estadisticas || {};
    }

    contentArea.innerHTML = `
            <div class="stats-grid">
                ${Object.entries(stats)
                  .map(
                    ([key, value]) => `
                    <div class="stat-card">
                        <div class="stat-value">${
                          typeof value === "number" ? value : value
                        }</div>
                        <div class="stat-label">${Utils.getTextoEstado(
                          key
                        )}</div>
                    </div>
                `
                  )
                  .join("")}
            </div>
            
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Bienvenido, ${
                      this.usuario.nombreUsuario
                    }</h3>
                </div>
                <div class="card-body">
                    <p>Sistema de Gestión de Consultoría - ${
                      this.usuario.rol
                    }</p>
                    <p class="mt-2">Utiliza el menú lateral para navegar entre las diferentes secciones del sistema.</p>
                </div>
            </div>
        `;
  }

  // Renderizar Solicitudes (implementación simplificada)
  renderSolicitudes() {
    const contentArea = document.getElementById("content-area");
    const solicitudes = solicitudController.listar();

    contentArea.innerHTML = `
            <div class="section">
                <div class="section-header">
                    <button class="btn btn-primary" onclick="app.showNuevaSolicitudModal()">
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
                                    <td>${s.descripcion}</td>
                                    <td>${Utils.getNombreCliente(
                                      s.idCliente
                                    )}</td>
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
                                            <button class="action-btn" onclick="app.verSolicitud('${
                                              s.idSolicitud
                                            }')">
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
        `;
  }

  // Otras funciones de renderizado continuarían aquí...
  // (simplificadas para demostración)

  renderClientes() {
    /* Similar pattern */
  }
  renderProyectos() {
    /* Similar pattern */
  }
  renderTareas() {
    /* Similar pattern */
  }
  renderReuniones() {
    /* Similar pattern */
  }
  renderFacturas() {
    /* Similar pattern */
  }
  renderUsuarios() {
    /* Similar pattern */
  }
  renderReportes() {
    /* Similar pattern */
  }

  // Logout
  handleLogout() {
    if (confirm("¿Está seguro que desea cerrar sesión?")) {
      authController.logout();
      this.usuario = null;
      Utils.mostrarNotificacion("Sesión cerrada correctamente", "success");
      this.showLogin();
    }
  }

  // Métodos auxiliares para mostrar modales y formularios
  showNuevaSolicitudModal() {
    // Implementación de modal
    alert("Modal de nueva solicitud (implementar con modal HTML)");
  }

  verSolicitud(id) {
    const solicitud = solicitudController.consultar(id);
    console.log("Ver solicitud:", solicitud);
    alert(`Ver solicitud: ${id}`);
  }
}

// Instancia global de la aplicación
const app = new App();

// Iniciar la aplicación cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  app.init();
});
