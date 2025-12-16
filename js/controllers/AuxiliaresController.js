// TipoServicioController.js
class TipoServicioController {
  constructor() {
    this.storageKey = "tiposServicio";
  }

  crear(datos) {
    const tipos = StorageManager.get(this.storageKey);
    const idTipo = StorageManager.generateId("TIPO");
    const tipo = new TipoServicio(idTipo, datos.nombre, datos.descripcion);
    tipos.push(tipo);
    StorageManager.save(this.storageKey, tipos);
    return { success: true, mensaje: "Tipo de servicio creado", tipo };
  }

  consultar(idTipo) {
    const tipos = StorageManager.get(this.storageKey);
    const tipo = tipos.find((t) => t.idTipoServicio === idTipo);
    return tipo ? TipoServicio.fromJSON(tipo) : null;
  }

  listar() {
    return StorageManager.get(this.storageKey).map((t) =>
      TipoServicio.fromJSON(t)
    );
  }

  modificar(idTipo, datos) {
    const tipos = StorageManager.get(this.storageKey);
    const index = tipos.findIndex((t) => t.idTipoServicio === idTipo);
    if (index !== -1) {
      tipos[index] = { ...tipos[index], ...datos };
      StorageManager.save(this.storageKey, tipos);
      return { success: true };
    }
    return { success: false };
  }
}

const tipoServicioController = new TipoServicioController();

// DisponibilidadController.js
class DisponibilidadController {
  constructor() {
    this.storageKey = "disponibilidades";
  }

  crear(datos) {
    const disponibilidades = StorageManager.get(this.storageKey);
    const idDisp = StorageManager.generateId("DISP");
    const disp = new DisponibilidadMensual(
      idDisp,
      datos.idConsultor,
      datos.mesAnio,
      datos.horasMinimas,
      datos.horasMaximas
    );
    disponibilidades.push(disp);
    StorageManager.save(this.storageKey, disponibilidades);

    // Agregar a consultor
    const consultor = consultorController.consultar(datos.idConsultor);
    if (consultor) {
      consultor.disponibilidades.push(idDisp);
      consultorController.modificar(datos.idConsultor, consultor);
    }

    return { success: true, mensaje: "Disponibilidad configurada", disp };
  }

  getDisponibilidadConsultorMes(idConsultor, mesAnio) {
    const disponibilidades = StorageManager.get(this.storageKey);
    const disp = disponibilidades.find(
      (d) => d.idConsultor === idConsultor && d.mesAnio === mesAnio
    );
    return disp ? DisponibilidadMensual.fromJSON(disp) : null;
  }

  getDisponibilidadMes(mesAnio) {
    const disponibilidades = StorageManager.get(this.storageKey);
    return disponibilidades
      .filter((d) => d.mesAnio === mesAnio)
      .map((d) => DisponibilidadMensual.fromJSON(d));
  }

  listar(filtros = {}) {
    let disp = StorageManager.get(this.storageKey).map((d) =>
      DisponibilidadMensual.fromJSON(d)
    );
    if (filtros.idConsultor) {
      disp = disp.filter((d) => d.idConsultor === filtros.idConsultor);
    }
    if (filtros.mesAnio) {
      disp = disp.filter((d) => d.mesAnio === filtros.mesAnio);
    }
    return disp;
  }

  modificar(idDisp, datos) {
    const disponibilidades = StorageManager.get(this.storageKey);
    const index = disponibilidades.findIndex(
      (d) => d.idDisponibilidad === idDisp
    );
    if (index !== -1) {
      disponibilidades[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, disponibilidades);
      return { success: true };
    }
    return { success: false };
  }
}

const disponibilidadController = new DisponibilidadController();

// ConfiguracionTarifasController.js - CU-006
class ConfiguracionTarifasController {
  constructor() {
    this.storageKey = "configuracionTarifas";
  }

  crear(datos) {
    const configs = StorageManager.get(this.storageKey);

    // Verificar que no exista ya
    const existente = configs.find((c) => c.mesAnio === datos.mesAnio);
    if (existente) {
      return {
        success: false,
        mensaje: "Ya existe configuración para este mes",
      };
    }

    const idConfig = StorageManager.generateId("CONF");
    const config = new ConfiguracionTarifas(idConfig, datos.mesAnio);

    config.tarifaMultaCancelacion = datos.tarifaMulta || 0;
    config.tarifaFijaMinima = datos.tarifaMinima || 0;

    // Agregar tarifas por tipo
    if (datos.tarifasPorTipo) {
      Object.keys(datos.tarifasPorTipo).forEach((idTipo) => {
        config.setTarifaTipo(idTipo, datos.tarifasPorTipo[idTipo]);
      });
    }

    configs.push(config);
    StorageManager.save(this.storageKey, configs);

    return {
      success: true,
      mensaje: "Configuración de tarifas creada",
      config,
    };
  }

  consultar(mesAnio) {
    const configs = StorageManager.get(this.storageKey);
    const config = configs.find((c) => c.mesAnio === mesAnio);
    return config ? ConfiguracionTarifas.fromJSON(config) : null;
  }

  notificarClientes(mesAnio) {
    const config = this.consultar(mesAnio);
    if (config && !config.notificadoClientes) {
      config.marcarNotificado();
      this.modificar(config.idConfiguracion, config);
      console.log(`📧 Tarifas del ${mesAnio} notificadas a todos los clientes`);
      return { success: true, mensaje: "Clientes notificados" };
    }
    return { success: false };
  }

  listar() {
    return StorageManager.get(this.storageKey).map((c) =>
      ConfiguracionTarifas.fromJSON(c)
    );
  }

  modificar(idConfig, datos) {
    const configs = StorageManager.get(this.storageKey);
    const index = configs.findIndex((c) => c.idConfiguracion === idConfig);
    if (index !== -1) {
      configs[index] = datos.toJSON ? datos.toJSON() : datos;
      StorageManager.save(this.storageKey, configs);
      return { success: true };
    }
    return { success: false };
  }
}

const configuracionTarifasController = new ConfiguracionTarifasController();
