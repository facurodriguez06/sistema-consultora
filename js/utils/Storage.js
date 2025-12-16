// Storage.js - Actualizado con nuevas entidades del sistema CORRECTO
class StorageManager {
  static KEYS = {
    usuarios: "usuarios",
    clientes: "clientes",
    consultores: "consultores",
    tiposServicio: "tiposServicio",
    convenios: "convenios",
    solicitudesServicio: "solicitudesServicio",
    disponibilidades: "disponibilidades",
    configuracionTarifas: "configuracionTarifas",
    facturas: "facturas",
    procesosFacturacion: "procesosFacturacion",
  };

  static get(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  static save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  static generateId(prefix) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 7);
    return `${prefix}-${timestamp}-${random}`;
  }

  static limpiarTodo() {
    Object.values(this.KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
    this.inicializarDatosPrueba();
  }

  static inicializarDatosPrueba() {
    // Solo inicializar si no hay datos
    if (this.get(this.KEYS.usuarios).length > 0) return;

    console.log("📦 Inicializando datos de prueba del sistema CORRECTO...");

    // 1. USUARIOS (con roles correctos) - MÁS USUARIOS
    const usuarios = [
      {
        idUsuario: "USR-SOCIO1",
        nombreUsuario: "socio",
        contrasenia: "socio123",
        rol: Rol.SOCIO_CONSULTORA,
        email: "socio@consultora.com",
      },
      {
        idUsuario: "USR-CONS1",
        nombreUsuario: "jperez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "jperez@consultor.com",
      },
      {
        idUsuario: "USR-CONS2",
        nombreUsuario: "mlopez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "mlopez@consultor.com",
      },
      {
        idUsuario: "USR-CONS3",
        nombreUsuario: "cgarcia",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "cgarcia@consultor.com",
      },
      {
        idUsuario: "USR-CONS4",
        nombreUsuario: "arodriguez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "arodriguez@consultor.com",
      },
      {
        idUsuario: "USR-CLI1",
        nombreUsuario: "cliente1",
        contrasenia: "cliente123",
        rol: Rol.CLIENTE,
        email: "contacto@empresademo.com",
      },
      {
        idUsuario: "USR-CLI2",
        nombreUsuario: "cliente2",
        contrasenia: "cliente123",
        rol: Rol.CLIENTE,
        email: "info@tecnosolutions.com",
      },
      {
        idUsuario: "USR-CLI3",
        nombreUsuario: "cliente3",
        contrasenia: "cliente123",
        rol: Rol.CLIENTE,
        email: "contacto@innovacorp.com",
      },
    ];
    this.save(this.KEYS.usuarios, usuarios);

    // 2. CONSULTORES (con especialidades) - MÁS CONSULTORES
    const consultores = [
      {
        idUsuario: "USR-CONS1",
        idConsultor: "USR-CONS1",
        nombreUsuario: "jperez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "jperez@consultor.com",
        nombre: "Juan Pérez",
        especialidades: ["TIPO-DEV", "TIPO-DB", "TIPO-WEB"],
        disponibilidades: [],
      },
      {
        idUsuario: "USR-CONS2",
        idConsultor: "USR-CONS2",
        nombreUsuario: "mlopez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "mlopez@consultor.com",
        nombre: "María López",
        especialidades: ["TIPO-DEV", "TIPO-SAP", "TIPO-BI"],
        disponibilidades: [],
      },
      {
        idUsuario: "USR-CONS3",
        idConsultor: "USR-CONS3",
        nombreUsuario: "cgarcia",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "cgarcia@consultor.com",
        nombre: "Carlos García",
        especialidades: ["TIPO-DB", "TIPO-CLOUD", "TIPO-SEC"],
        disponibilidades: [],
      },
      {
        idUsuario: "USR-CONS4",
        idConsultor: "USR-CONS4",
        nombreUsuario: "arodriguez",
        contrasenia: "consultor123",
        rol: Rol.CONSULTOR,
        email: "arodriguez@consultor.com",
        nombre: "Ana Rodríguez",
        especialidades: ["TIPO-WEB", "TIPO-MOBILE", "TIPO-UX"],
        disponibilidades: [],
      },
    ];
    this.save(this.KEYS.consultores, consultores);

    // 3. CLIENTES - MÁS CLIENTES
    const clientes = [
      {
        idCliente: "CLI-DEMO1",
        razonSocial: "Empresa Demo SA",
        cuit: "20-12345678-9",
        direccion: "Av. Siempreviva 123, CABA",
        telefono: "+54 11 4123-4567",
        email: "contacto@empresademo.com",
        convenios: [],
        activo: true,
      },
      {
        idCliente: "CLI-TECNO1",
        razonSocial: "TecnoSolutions SRL",
        cuit: "20-98765432-1",
        direccion: "Av. Corrientes 4500, CABA",
        telefono: "+54 11 4567-8901",
        email: "info@tecnosolutions.com",
        convenios: [],
        activo: true,
      },
      {
        idCliente: "CLI-INNOVA1",
        razonSocial: "InnovaCorp SA",
        cuit: "20-11223344-5",
        direccion: "Av. Libertador 2200, CABA",
        telefono: "+54 11 4890-1234",
        email: "contacto@innovacorp.com",
        convenios: [],
        activo: true,
      },
    ];
    this.save(this.KEYS.clientes, clientes);

    // 4. TIPOS DE SERVICIO - MÁS TIPOS
    const tiposServicio = [
      {
        idTipoServicio: "TIPO-DEV",
        nombre: "Desarrollo de Software",
        descripcion: "Desarrollo y programación de aplicaciones enterprise",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-DB",
        nombre: "Administración de Bases de Datos",
        descripcion: "Gestión, optimización y mantenimiento de BBDD",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-SAP",
        nombre: "Consultoría SAP",
        descripcion: "Implementación y soporte de sistemas SAP",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-WEB",
        nombre: "Desarrollo Web",
        descripcion: "Aplicaciones web modernas con tecnologías actuales",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-MOBILE",
        nombre: "Desarrollo Mobile",
        descripcion: "Apps nativas y multiplataforma iOS/Android",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-CLOUD",
        nombre: "Arquitectura Cloud",
        descripcion: "Diseño e implementación en AWS, Azure, GCP",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-BI",
        nombre: "Business Intelligence",
        descripcion: "Análisis de datos e inteligencia de negocios",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-SEC",
        nombre: "Seguridad Informática",
        descripcion: "Auditorías de seguridad y pentesting",
        activo: true,
      },
      {
        idTipoServicio: "TIPO-UX",
        nombre: "Diseño UX/UI",
        descripcion: "Experiencia de usuario e interfaces modernas",
        activo: true,
      },
    ];
    this.save(this.KEYS.tiposServicio, tiposServicio);

    // 5. DISPONIBILIDADES MENSUALES (para TODOS los consultores)
    const mesActual = new Date().toISOString().substring(0, 7);
    const mesSiguiente = this.calcularMesSiguiente(mesActual);

    const disponibilidades = [
      // Juan Pérez
      {
        idDisponibilidad: "DISP-1",
        idConsultor: "USR-CONS1",
        mesAnio: mesActual,
        horasMinimas: 80,
        horasMaximas: 160,
      },
      {
        idDisponibilidad: "DISP-2",
        idConsultor: "USR-CONS1",
        mesAnio: mesSiguiente,
        horasMinimas: 80,
        horasMaximas: 160,
      },
      // María López
      {
        idDisponibilidad: "DISP-3",
        idConsultor: "USR-CONS2",
        mesAnio: mesActual,
        horasMinimas: 100,
        horasMaximas: 180,
      },
      {
        idDisponibilidad: "DISP-4",
        idConsultor: "USR-CONS2",
        mesAnio: mesSiguiente,
        horasMinimas: 100,
        horasMaximas: 180,
      },
      // Carlos García
      {
        idDisponibilidad: "DISP-5",
        idConsultor: "USR-CONS3",
        mesAnio: mesActual,
        horasMinimas: 60,
        horasMaximas: 120,
      },
      {
        idDisponibilidad: "DISP-6",
        idConsultor: "USR-CONS3",
        mesAnio: mesSiguiente,
        horasMinimas: 60,
        horasMaximas: 120,
      },
      // Ana Rodríguez
      {
        idDisponibilidad: "DISP-7",
        idConsultor: "USR-CONS4",
        mesAnio: mesActual,
        horasMinimas: 90,
        horasMaximas: 160,
      },
      {
        idDisponibilidad: "DISP-8",
        idConsultor: "USR-CONS4",
        mesAnio: mesSiguiente,
        horasMinimas: 90,
        horasMaximas: 160,
      },
    ];
    this.save(this.KEYS.disponibilidades, disponibilidades);

    // Actualizar consultores con disponibilidades
    consultores[0].disponibilidades = ["DISP-1", "DISP-2"];
    consultores[1].disponibilidades = ["DISP-3", "DISP-4"];
    consultores[2].disponibilidades = ["DISP-5", "DISP-6"];
    consultores[3].disponibilidades = ["DISP-7", "DISP-8"];
    this.save(this.KEYS.consultores, consultores);

    // 6. CONFIGURACIÓN DE TARIFAS
    const tarifas = [
      {
        idConfiguracion: "CONF-1",
        mesAnio: mesActual,
        tarifasPorTipo: {
          "TIPO-DEV": 5000,
          "TIPO-DB": 6000,
          "TIPO-SAP": 7000,
          "TIPO-WEB": 4500,
          "TIPO-MOBILE": 5500,
          "TIPO-CLOUD": 7500,
          "TIPO-BI": 6500,
          "TIPO-SEC": 8000,
          "TIPO-UX": 4000,
        },
        tarifaMultaCancelacion: 50000,
        tarifaFijaMinima: 10000,
        fechaCreacion: new Date().toISOString(),
        notificadoClientes: true,
      },
    ];
    this.save(this.KEYS.configuracionTarifas, tarifas);

    // 7. CONVENIOS DEMO - VARIOS ESTADOS
    const convenios = [
      // Convenio ACTIVO para Cliente 1
      {
        idConvenio: "CONV-DEMO1",
        idCliente: "CLI-DEMO1",
        proyecto: "Modernización Sistema ERP",
        fechaInicio: mesActual + "-01",
        fechaFin: mesSiguiente + "-30",
        estado: EstadoConvenio.ACTIVO,
        tarifaMultaCancelacion: 50000,
        tarifaFijaMinima: 10000,
        detalles: [
          {
            idConvenio: "CONV-DEMO1",
            idTipoServicio: "TIPO-DEV",
            horasMinimasMensuales: 40,
          },
          {
            idConvenio: "CONV-DEMO1",
            idTipoServicio: "TIPO-DB",
            horasMinimasMensuales: 20,
          },
        ],
        fechaFirma: new Date().toISOString(),
      },
      // Convenio ACTIVO para Cliente 2
      {
        idConvenio: "CONV-TECNO1",
        idCliente: "CLI-TECNO1",
        proyecto: "Migración a Cloud AWS",
        fechaInicio: mesActual + "-01",
        fechaFin: mesSiguiente + "-30",
        estado: EstadoConvenio.ACTIVO,
        tarifaMultaCancelacion: 50000,
        tarifaFijaMinima: 10000,
        detalles: [
          {
            idConvenio: "CONV-TECNO1",
            idTipoServicio: "TIPO-CLOUD",
            horasMinimasMensuales: 30,
          },
          {
            idConvenio: "CONV-TECNO1",
            idTipoServicio: "TIPO-SEC",
            horasMinimasMensuales: 15,
          },
          {
            idConvenio: "CONV-TECNO1",
            idTipoServicio: "TIPO-WEB",
            horasMinimasMensuales: 25,
          },
        ],
        fechaFirma: new Date().toISOString(),
      },
      // Convenio EN_REVISION para Cliente 3
      {
        idConvenio: "CONV-INNOVA1",
        idCliente: "CLI-INNOVA1",
        proyecto: "App Mobile Multiplataforma",
        fechaInicio: mesActual + "-01",
        fechaFin: mesSiguiente + "-30",
        estado: EstadoConvenio.EN_REVISION,
        tarifaMultaCancelacion: 50000,
        tarifaFijaMinima: 10000,
        detalles: [
          {
            idConvenio: "CONV-INNOVA1",
            idTipoServicio: "TIPO-MOBILE",
            horasMinimasMensuales: 50,
          },
          {
            idConvenio: "CONV-INNOVA1",
            idTipoServicio: "TIPO-UX",
            horasMinimasMensuales: 20,
          },
        ],
        fechaFirma: null,
      },
    ];
    this.save(this.KEYS.convenios, convenios);

    // Actualizar clientes con sus convenios
    clientes[0].convenios.push("CONV-DEMO1");
    clientes[1].convenios.push("CONV-TECNO1");
    clientes[2].convenios.push("CONV-INNOVA1");
    this.save(this.KEYS.clientes, clientes);

    // 8. Inicializar arrays vacíos
    this.save(this.KEYS.solicitudesServicio, []);
    this.save(this.KEYS.facturas, []);
    console.log("✅ Datos de prueba inicializados correctamente");
    console.log(`📅 Mes actual: ${mesActual}`);
    console.log(`👥 Usuarios: 1 Socio, 4 Consultores, 3 Clientes`);
    console.log(
      `📋 9 Tipos de Servicio | 3 Clientes | 4 Consultores con especialidades`
    );
    console.log(
      `📊 3 Convenios: 2 ACTIVOS (Cliente 1 y 2), 1 EN_REVISION (Cliente 3)`
    );
    console.log(
      `💡 Login como Cliente para solicitar servicios | Consultor para gestionar | Socio para administrar`
    );
    console.log(`🎯 CREDENCIALES:`);
    console.log(`   Socio: socio/socio123`);
    console.log(
      `   Clientes: cliente1/cliente123, cliente2/cliente123, cliente3/cliente123`
    );
    console.log(
      `   Consultores: jperez/consultor123, mlopez/consultor123, cgarcia/consultor123, arodriguez/consultor123`
    );
  }

  static calcularMesSiguiente(mesAnio) {
    const [año, mes] = mesAnio.split("-").map(Number);
    const siguiente = new Date(año, mes, 1);
    return siguiente.toISOString().substring(0, 7);
  }
}
