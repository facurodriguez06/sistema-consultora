// app-crud-extensions.js - Extensiones CRUD para Socio

// CRUD Tipos de Servicio
App.prototype.renderTiposServicio = function () {
  const tipos = tipoServicioController.listar();
  const tabContent = document.getElementById("tab-content");

  tabContent.innerHTML = `
        <div class="section">
            <div class="section-header">
                <h2>Tipos de Servicio</h2>
                <button class="btn btn-primary" onclick="app.modalNuevoTipoServicio()">
                    <i class="fas fa-plus"></i> Nuevo Tipo de Servicio
                </button>
            </div>

            <div class="dashboard-grid">
                ${tipos
                  .map(
                    (t) => `
                    <div class="card">
                        <div class="card-header">
                            <h4>${t.nombre}</h4>
                            <span class="badge ${
                              t.activo ? "bg-success" : "bg-secondary"
                            }">${t.activo ? "Activo" : "Inactivo"}</span>
                        </div>
                        <div class="card-body">
                            <p>${t.descripcion}</p>
                            <div class="mt-3" style="display: flex; gap: 0.5rem;">
                                <button class="btn btn-sm btn-primary" onclick="app.editarTipoServicio('${
                                  t.idTipoServicio
                                }')">
                                    <i class="fas fa-edit"></i> Editar
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="app.eliminarTipoServicio('${
                                  t.idTipoServicio
                                }')">
                                    <i class="fas fa-trash"></i> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                `
                  )
                  .join("")}
            </div>
        </div>
    `;
};

App.prototype.modalNuevoTipoServicio = function (idTipo = null) {
  const tipo = idTipo ? tipoServicioController.consultar(idTipo) : null;

  const modal = `
        <div class="modal show">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>${tipo ? "Editar" : "Nuevo"} Tipo de Servicio</h3>
                    <button onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form onsubmit="app.guardarTipoServicio(event, '${
                  idTipo || ""
                }')">
                    <div class="form-group">
                        <label class="form-label">Nombre *</label>
                        <input type="text" id="tipo-nombre" class="form-control" value="${
                          tipo?.nombre || ""
                        }" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Descripción</label>
                        <textarea id="tipo-desc" class="form-control" rows="3">${
                          tipo?.descripcion || ""
                        }</textarea>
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

App.prototype.guardarTipoServicio = function (e, idTipo) {
  e.preventDefault();

  const datos = {
    nombre: document.getElementById("tipo-nombre").value,
    descripcion: document.getElementById("tipo-desc").value,
  };

  let result;
  if (idTipo) {
    result = tipoServicioController.modificar(idTipo, datos);
  } else {
    result = tipoServicioController.crear(datos);
  }

  if (result.success) {
    showSuccess(result.mensaje);
    document.querySelector(".modal").remove();
    this.renderTiposServicio();
  } else {
    showError(result.mensaje);
  }
};

App.prototype.editarTipoServicio = function (id) {
  this.modalNuevoTipoServicio(id);
};

App.prototype.eliminarTipoServicio = function (id) {
  if (confirm("¿Está seguro de eliminar este tipo de servicio?")) {
    // Verificar que no haya convenios o servicios usando este tipo
    const convenios = convenioController.listar();
  showConfirm("¿Está seguro de eliminar este tipo de servicio?", () => {
    const tipos = JSON.parse(localStorage.getItem("tiposServicio")) || [];
    const nuevaLista = tipos.filter((t) => t.idTipoServicio !== id);
    localStorage.setItem("tiposServicio", JSON.stringify(nuevaLista));

    if (nuevaLista.length === tipos.length) {
      showError("No se pudo encontrar el tipo de servicio");
    } else {
      showSuccess("Tipo de servicio eliminado");
      this.renderTiposServicio();
    }
  });
};

App.prototype.eliminarConsultor = function (id) {
  showConfirm("¿Está seguro de eliminar este consultor?", () => {
    // Eliminar de la lista de consultores
    const consultores = JSON.parse(localStorage.getItem("consultores")) || [];
    const nuevaListaConsultores = consultores.filter((c) => c.idConsultor !== id);
    localStorage.setItem("consultores", JSON.stringify(nuevaListaConsultores));

    // Eliminar de la lista de usuarios (asumiendo que un consultor es también un usuario)
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const nuevaListaUsuarios = usuarios.filter((u) => u.idUsuario !== id);
    localStorage.setItem("usuarios", JSON.stringify(nuevaListaUsuarios));

    if (nuevaListaConsultores.length === consultores.length) {
      showError("No se pudo encontrar el consultor");
    } else {
      showSuccess("Consultor eliminado");
      this.renderConsultores();
    }
  });
};

// CRUD Consultores
App.prototype.renderConsultores = function () {
  const consultores = consultorController.listar();
  const tabContent = document.getElementById("tab-content");

  tabContent.innerHTML = `
        <div class="section">
            <div class="section-header">
                <h2>Consultores</h2>
                <button class="btn btn-primary" onclick="app.modalNuevoConsultor()">
                    <i class="fas fa-plus"></i> Nuevo Consultor
                </button>
            </div>

            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Usuario</th>
                            <th>Especialidades</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${consultores
                          .map(
                            (c) => `
                            <tr>
                                <td>${c.nombre}</td>
                                <td>${c.email}</td>
                                <td>${c.nombreUsuario}</td>
                                <td>${c.especialidades.length} especialidades</td>
                                <td>
                                    <button class="btn btn-sm btn-primary" onclick="app.verConsultor('${c.idConsultor}')">
                                        <i class="fas fa-eye"></i> Ver
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="app.eliminarConsultor('${c.idConsultor}')">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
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

App.prototype.modalNuevoConsultor = function () {
  const modal = `
        <div class="modal show">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>Nuevo Consultor</h3>
                    <button onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form onsubmit="app.guardarConsultor(event)">
                    <div class="form-group">
                        <label class="form-label">Nombre Completo *</label>
                        <input type="text" id="cons-nombre" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" id="cons-email" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Usuario *</label>
                        <input type="text" id="cons-usuario" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Contraseña *</label>
                        <input type="password" id="cons-password" class="form-control" required>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Crear Consultor</button>
                    </div>
                </form>
            </div>
        </div>
    `;
  document.body.insertAdjacentHTML("beforeend", modal);
};

App.prototype.guardarConsultor = function (e) {
  e.preventDefault();

  const idUsuario = StorageManager.generateId("USR");

  const consultor = {
    idUsuario,
    idConsultor: idUsuario,
    nombreUsuario: document.getElementById("cons-usuario").value,
    contrasenia: document.getElementById("cons-password").value,
    rol: Rol.CONSULTOR,
    email: document.getElementById("cons-email").value,
    nombre: document.getElementById("cons-nombre").value,
    especialidades: [],
    disponibilidades: [],
  };

  // Guardar en usuarios
  const usuarios = StorageManager.get("usuarios");
  usuarios.push({
    idUsuario,
    nombreUsuario: consultor.nombreUsuario,
    contrasenia: consultor.contrasenia,
    rol: Rol.CONSULTOR,
    email: consultor.email,
  });
  StorageManager.save("usuarios", usuarios);

  // Guardar en consultores
  const consultores = StorageManager.get("consultores");
  consultores.push(consultor);
  StorageManager.save("consultores", consultores);

  showSuccess("Consultor creado exitosamente");
  document.querySelector(".modal").remove();
  this.renderConsultores();
};

App.prototype.verConsultor = function (id) {
  const consultor = consultorController.consultar(id);
  const tipos = tipoServicioController.listar();

  const modal = `
        <div class="modal show">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>${consultor.nombre} (${
    consultor.especialidades.length
  } especialidades)</h3>
                    <button onclick="this.closest('.modal').remove(); app.renderConsultores();">&times;</button>
                </div>
                <div class="card-body">
                    <p><strong>Email:</strong> ${consultor.email}</p>
                    <p><strong>Usuario:</strong> ${consultor.nombreUsuario}</p>
                    
                    <h4 class="mt-3">Especialidades</h4>
                    ${tipos
                      .map(
                        (t) => `
                        <div class="form-check">
                            <input type="checkbox" class="form-check-input" 
                                ${
                                  consultor.especialidades.includes(
                                    t.idTipoServicio
                                  )
                                    ? "checked"
                                    : ""
                                }
                                onchange="app.toggleEspecialidadConsultor('${id}', '${
                          t.idTipoServicio
                        }', this.checked)">
                            <label class="form-check-label">${t.nombre}</label>
                        </div>
                    `
                      )
                      .join("")}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="this.closest('.modal').remove(); app.renderConsultores();">Cerrar</button>
                </div>
            </div>
        </div>
    `;
  document.body.insertAdjacentHTML("beforeend", modal);
};

App.prototype.toggleEspecialidadConsultor = function (
  idConsultor,
  idTipo,
  agregar
) {
  console.log("🔧 toggleEspecialidadConsultor called:", {
    idConsultor,
    idTipo,
    agregar,
  });

  if (agregar) {
    console.log("➕ Agregando especialidad:", idTipo);
    const result = consultorController.agregarEspecialidad(idConsultor, idTipo);
    console.log("✅ Resultado agregar:", result);
  } else {
    console.log("➖ Removiendo especialidad:", idTipo);
    const result = consultorController.removerEspecialidad(idConsultor, idTipo);
    console.log("✅ Resultado remover:", result);
  }

  // Verificar que se guardó
  const consultorActualizado = consultorController.consultar(idConsultor);
  console.log(
    "📋 Especialidades actualizadas:",
    consultorActualizado.especialidades
  );

  // Actualizar contador en el modal si existe
  const modal = document.querySelector(".modal");
  if (modal) {
    const titulo = modal.querySelector("h3");
    if (titulo) {
      const consultor = consultorController.consultar(idConsultor);
      titulo.textContent = `${consultor.nombre} (${consultor.especialidades.length} especialidades)`;
    }
  }
};

App.prototype.eliminarConsultor = function (id) {
  if (confirm("¿Está seguro de eliminar este consultor?")) {
    // Eliminar de consultores
    const consultores = StorageManager.get("consultores");
    const filtered = consultores.filter((c) => c.idConsultor !== id);
    StorageManager.save("consultores", filtered);

    // Eliminar de usuarios
    const usuarios = StorageManager.get("usuarios");
    const filteredUsuarios = usuarios.filter((u) => u.idUsuario !== id);
    StorageManager.save("usuarios", filteredUsuarios);

    alert("Consultor eliminado");
    this.renderConsultores();
  }
};

// CRUD Clientes mejorado
App.prototype.renderClientesCRUD = function () {
  const clientes = clienteController.listar();
  const tabContent = document.getElementById("tab-content");

  tabContent.innerHTML = `
        <div class="section">
            <div class="section-header">
                <h2>Clientes</h2>
                <button class="btn btn-primary" onclick="app.modalNuevoCliente()">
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
                            <th>Convenios</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clientes
                          .map(
                            (c) => `
                            <tr>
                                <td>${c.razonSocial}</td>
                                <td>${c.cuit}</td>
                                <td>${c.email}</td>
                                <td>${c.telefono || "-"}</td>
                                <td>${c.convenios.length}</td>
                                <td>
                                    <button class="btn btn-sm btn-primary" onclick="app.editarCliente('${
                                      c.idCliente
                                    }')">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="app.eliminarClienteAdmin('${
                                      c.idCliente
                                    }')">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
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

App.prototype.modalNuevoCliente = function (idCliente = null) {
  const cliente = idCliente ? clienteController.consultar(idCliente) : null;

  const modal = `
        <div class="modal show">
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>${cliente ? "Editar" : "Nuevo"} Cliente</h3>
                    <button onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form onsubmit="app.guardarClienteAdmin(event, '${
                  idCliente || ""
                }')">
                    <div class="form-group">
                        <label class="form-label">Razón Social *</label>
                        <input type="text" id="cli-razon" class="form-control" value="${
                          cliente?.razonSocial || ""
                        }" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">CUIT (XX-XXXXXXXX-X) *</label>
                        <input type="text" id="cli-cuit" class="form-control" value="${
                          cliente?.cuit || ""
                        }" placeholder="20-12345678-9" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" id="cli-email" class="form-control" value="${
                          cliente?.email || ""
                        }" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Teléfono</label>
                        <input type="tel" id="cli-telefono" class="form-control" value="${
                          cliente?.telefono || ""
                        }">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Dirección</label>
                        <input type="text" id="cli-direccion" class="form-control" value="${
                          cliente?.direccion || ""
                        }">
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

App.prototype.guardarClienteAdmin = function (e, idCliente) {
  e.preventDefault();

  const datos = {
    razonSocial: document.getElementById("cli-razon").value,
    cuit: document.getElementById("cli-cuit").value,
    email: document.getElementById("cli-email").value,
    telefono: document.getElementById("cli-telefono").value,
    direccion: document.getElementById("cli-direccion").value,
  };

  let result;
  if (idCliente) {
    result = clienteController.modificar(idCliente, datos);
  } else {
    result = clienteController.crear(datos);
  }

  if (result.success) {
    showSuccess(result.mensaje);
    document.querySelector(".modal").remove();
    this.renderClientesCRUD();
  } else {
    showError(result.mensaje);
  }
};

App.prototype.editarCliente = function (id) {
  this.modalNuevoCliente(id);
};

App.prototype.eliminarClienteAdmin = function (id) {
  const result = clienteController.eliminar(id);
  if (result.success) {
    alert(result.mensaje);
    this.renderClientesCRUD();
  } else {
    alert(result.mensaje);
  }
};
