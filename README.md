# Sistema de Gestión de Consultoría

Sistema completo de gestión para consultoría desarrollado en HTML, CSS y JavaScript puro. Implementa todos los casos de uso, diagramas de clases, diagramas de secuencia y diagramas de transición de estados del proyecto de Ingeniería en Sistemas de Información.

## 📋 Características Principales

### Actores del Sistema

- **Solicitante**: Clientes que solicitan servicios
- **Consultor**: Profesionales que ejecutan proyectos y tareas
- **Administrador**: Gestiona el sistema completo

### Casos de Uso Implementados

1. ✅ **CU-001**: Gestionar Clientes (CRUD completo)
2. ✅ **CU-002**: Gestionar Solicitudes de Servicio (con máquina de estados: 7 estados)
3. ✅ **CU-003**: Agendar Reuniones
4. ✅ **CU-004**: Gestionar Proyectos (CRUD + asignación de consultores)
5. ✅ **CU-005**: Gestionar Tareas (CRUD + registro de horas)
6. ✅ **CU-006**: Registrar Horas en Tareas
7. ✅ **CU-007**: Generar Facturas (con sistema de facturación externo simulado)
8. ✅ **CU-008**: Gestionar Usuarios (CRUD de usuarios del sistema)
9. ✅ **CU-009**: Generar Reportes

### Diagramas de Secuencia Implementados

- ✅ Crear Solicitud de Servicio
- ✅ Asignar Consultor a Proyecto
- ✅ Registrar Horas en Tarea
- ✅ Generar Factura

### Diagramas de Transición de Estados

- ✅ **Solicitud de Servicio**: 7 estados con validación de transiciones
- ✅ **Factura**: 4 estados con verificación de vencimiento automática
- ✅ **Convenio**: 6 estados con flujo de aprobación completo
- ✅ **Proyecto**: 4 estados
- ✅ **Tarea**: 4 estados

## 🚀 Instalación y Uso

### Requisitos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- No requiere instalación de dependencias adicionales

### Ejecución del Sistema

1. **Abrir el archivo HTML**:

   ```
   Hacer doble clic en: sistema-consultora/index.html
   ```

2. **Iniciar sesión con usuarios de prueba**:

   - **Administrador**:

     - Usuario: `admin`
     - Contraseña: `admin123`

   - **Consultor**:

     - Usuario: `jperez`
     - Contraseña: `consultor123`

   - **Solicitante**:
     - Usuario: `mgarcia`
     - Contraseña: `solicitante123`

3. **Navegar por el sistema**:
   - Usa el menú lateral para acceder a las diferentes secciones
   - El menú se adapta según el rol del usuario autenticado

## 📂 Estructura del Proyecto

```
sistema-consultora/
├── index.html                      # Página principal
├── css/
│   ├── variables.css              # Variables CSS del sistema de diseño
│   ├── components.css             # Componentes reutilizables
│   └── main.css                   # Estilos principales
├── js/
│   ├── models/                    # Modelos de dominio (10 clases)
│   │   ├── Usuario.js
│   │   ├── Solicitante.js
│   │   ├── Consultor.js
│   │   ├── Cliente.js
│   │   ├── SolicitudServicio.js
│   │   ├── Proyecto.js
│   │   ├── Tarea.js
│   │   ├── Reunion.js
│   │   ├── Factura.js
│   │   └── Convenio.js
│   ├── controllers/               # Controladores (7 controladores)
│   │   ├── AuthController.js
│   │   ├── ClienteController.js
│   │   ├── SolicitudController.js
│   │   ├── ProyectoController.js
│   │   ├── TareaController.js
│   │   ├── ReunionController.js
│   │   ├── FacturaController.js
│   │   └── UsuarioController.js
│   ├── utils/                     # Utilidades
│   │   ├── Storage.js
│   │   ├── Validaciones.js
│   │   └── Utils.js
│   └── app.js                     # Inicialización de la aplicación
└── README.md                      # Este archivo
```

## 💾 Persistencia de Datos

El sistema utiliza **LocalStorage** para persistir los datos. Esto significa que:

- Los datos se guardan automáticamente en el navegador
- Los datos persisten entre sesiones
- Cada navegador tiene sus propios datos independientes

### Reiniciar Datos

Para volver al estado inicial con datos de prueba, usar el botón "Reiniciar Datos" en la parte superior derecha.

## 🔐 Seguridad y Roles

### Control de Acceso

- Cada usuario tiene un rol asignado (ADMINISTRADOR, CONSULTOR, SOLICITANTE)
- Las vistas y acciones se filtran según el rol del usuario
- Solo se muestran los datos relevantes para cada rol

### Permisos por Rol

**ADMINISTRADOR**:

- Acceso completo a todo el sistema
- Gestión de usuarios, clientes, proyectos, facturas
- Generación de reportes

**CONSULTOR**:

- Ver y gestionar sus proyectos asignados
- Registrar horas en tareas
- Crear y modificar tareas
- Participar en reuniones

**SOLICITANTE**:

- Crear y gestionar sus solicitudes de servicio
- Ver estado de sus proyectos
- Participar en reuniones

## 📊 Funcionalidades Clave

### Gestión de Solicitudes

- Crear nueva solicitud de servicio
- Estados: NUEVA → EN_EVALUACION → APROBADA/RECHAZADA → EN_PROGRESO → COMPLETADA/CANCELADA
- Asignación automática a proyectos cuando se aprueba

### Gestión de Proyectos

- Crear proyecto desde solicitud aprobada
- Asignar múltiples consultores
- Crear y asignar tareas
- Estados: PLANIFICADO → EN_EJECUCION → FINALIZADO/CANCELADO

### Registro de Horas

- Los consultores registran horas en sus tareas
- Acumulación automática de horas
- Las tareas cambian a EN_PROGRESO automáticamente al registrar horas

### Facturación

- Generación automática de facturas para proyectos finalizados
- Cálculo automático basado en horas registradas (tarifa: $5000/hora)
- Estados: PENDIENTE → PAGADA/VENCIDA → ANULADA
- Verificación automática de vencimientos (30 días)

## 🎨 Diseño UI/UX

### Características de Diseño

- ✅ Diseño responsivo (adaptado a mobile, tablet y desktop)
- ✅ Paleta de colores moderna con gradientes
- ✅ Animaciones sutiles y transiciones suaves
- ✅ Iconos Font Awesome
- ✅ Tipografía Google Fonts (Inter)
- ✅ Sistema de badges de estados con colores semánticos
- ✅ Feedback visual inmediato en todas las acciones

## 🛠️ Validaciones Implementadas

- Email (formato válido)
- CUIT argentino (formato XX-XXXXXXXX-X)
- Teléfono
- Contraseñas (mínimo 6 caracteres)
- Campos requeridos
- Fechas (formato y validez)
- Rangos de fechas
- Números positivos

## 📝 Notas para el Final

Este sistema fue desarrollado siguiendo **estrictamente** todos los diagramas del proyecto:

1. **Modelo de Casos de Uso (MCU)**: Los 9 casos de uso principales están completamente implementados
2. **Diagrama de Clases**: Las 14 clases del diagrama están implementadas con todos sus atributos y métodos
3. **Diagramas de Secuencia**: Los 4 diagramas principales están implementados paso a paso
4. **Diagramas de Transición de Estados (DTE)**: Todos los estados y transiciones están validados en el código
5. **Modelo Entidad-Relación (MER)**: Las 9 entidades y sus relaciones están implementadas

### Flujos Principales Verificados

✅ **Flujo completo de Solicitud**:

1. Solicitante crea solicitud → Estado NUEVA
2. Consultor evalúa → Estado EN_EVALUACION
3. Consultor aprueba → Estado APROBADA
4. Se crea proyecto → Estado EN_PROGRESO
5. Proyecto finaliza → Estado COMPLETADA

✅ **Flujo completo de Proyecto**:

1. Se crea desde solicitud aprobada → Estado PLANIFICADO
2. Se asignan consultores
3. Se crean tareas
4. Se inicia proyecto → Estado EN_EJECUCION
5. Consultores registran horas
6. Se finaliza proyecto → Estado FINALIZADO
7. Se genera factura

## 🐛 Solución de Problemas

### Los datos no persisten

- Verificar que el navegador permita LocalStorage
- No usar modo incógnito/privado

### No puedo iniciar sesión

- Verificar las credenciales de prueba
- Reiniciar datos con el botón superior

### Error al cargar el sistema

- Abrir la consola del navegador (F12) para ver errores
- Verificar que todos los archivos JS estén en sus carpetas correctas

## 👨‍💻 Autor

Desarrollado para el final de **Diseño de Sistemas** - Ingeniería en Sistemas de Información

---

**Última actualización**: Diciembre 2025
