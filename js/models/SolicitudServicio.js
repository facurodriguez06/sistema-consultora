// SolicitudServicio.js - Solicitud de servicio realizada por un CLIENTE
// Reemplaza completamente la implementación anterior incorrecta

class SolicitudServicio {
    constructor(idSolicitud, idConvenio, mesAnio, idTipoServicio, descripcionActividad, horasEstimadas) {
        this.idSolicitud = idSolicitud;
        this.idConvenio = idConvenio;
        this.mesAnio = mesAnio; // "2025-03"
        this.idTipoServicio = idTipoServicio;
        this.descripcionActividad = descripcionActividad;
        this.horasEstimadas = horasEstimadas;
        this.horasReales = 0;
        this.consultorAsignado = null;
        this.estado = EstadoServicio.SOLICITADA;
        this.fechaSolicitud = new Date().toISOString();
        this.fechaAsignacion = null;
        this.fechaCompletada = null;
        this.justificacionAlcance = '';
        this.requiereRefinamiento = false;
        this.observacionesCliente = '';
    }

    // Transiciones de estado según DTE y enunciado
    asignar(idConsultor) {
        if (this.estado === EstadoServicio.SOLICITADA) {
            this.consultorAsignado = idConsultor;
            this.estado = EstadoServicio.ASIGNADA;
            this.fechaAsignacion = new Date().toISOString();
            return true;
        }
        return false;
    }

    rechazar(motivo) {
        if (this.estado === EstadoServicio.SOLICITADA) {
            this.estado = EstadoServicio.RECHAZADA;
            this.observacionesRechazo = motivo;
            return true;
        }
        return false;
    }

    iniciar() {
        if (this.estado === EstadoServicio.ASIGNADA) {
            this.estado = EstadoServicio.EN_PROGRESO;
            this.fechaInicio = new Date().toISOString();
            return true;
        }
        return false;
    }

    completar(horasReales, justificacionAlcance) {
        if (this.estado === EstadoServicio.EN_PROGRESO) {
            this.horasReales = horasReales;
            this.justificacionAlcance = justificacionAlcance;
            this.estado = EstadoServicio.COMPLETADA;
            this.fechaCompletada = new Date().toISOString();
            return true;
        }
        return false;
    }

    aprobarPorCliente() {
        if (this.estado === EstadoServicio.COMPLETADA || this.estado === EstadoServicio.REQUIERE_REFINAMIENTO) {
            this.estado = EstadoServicio.APROBADA_CLIENTE;
            this.fechaAprobacion = new Date().toISOString();
            return true;
        }
        return false;
    }

    rechazarPorCliente(observaciones) {
        if (this.estado === EstadoServicio.COMPLETADA) {
            this.estado = EstadoServicio.RECHAZADA_CLIENTE;
            this.observacionesCliente = observaciones;
            return true;
        }
        return false;
    }

    marcarRefinamiento(requiere) {
        // El Socio marca que requiere refinamiento
        if (this.estado === EstadoServicio.COMPLETADA) {
            this.requiereRefinamiento = requiere;
            if (requiere) {
                this.estado = EstadoServicio.REQUIERE_REFINAMIENTO;
            }
            return true;
        }
        return false;
    }

    // Verificar si es facturable (solo servicios aprobados por cliente)
    esFacturable() {
        return this.estado === EstadoServicio.APROBADA_CLIENTE;
    }

    static fromJSON(json) {
        return Object.assign(new SolicitudServicio(), json);
    }

    toJSON() {
        return {
            idSolicitud: this.idSolicitud,
            idConvenio: this.idConvenio,
            mesAnio: this.mesAnio,
            idTipoServicio: this.idTipoServicio,
            descripcionActividad: this.descripcionActividad,
            horasEstimadas: this.horasEstimadas,
            horasReales: this.horasReales,
            consultorAsignado: this.consultorAsignado,
            estado: this.estado,
            fechaSolicitud: this.fechaSolicitud,
            fechaAsignacion: this.fechaAsignacion,
            fechaCompletada: this.fechaCompletada,
            justificacionAlcance: this.justificacionAlcance,
            requiereRefinamiento: this.requiereRefinamiento,
            observacionesCliente: this.observacionesCliente,
            observacionesRechazo: this.observacionesRechazo,
            fechaInicio: this.fechaInicio,
            fechaAprobacion: this.fechaAprobacion
        };
    }
}
