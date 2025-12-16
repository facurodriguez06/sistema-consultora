// Validaciones - Utilidades para validar formularios y datos
class Validaciones {
  // Validar email
  static validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // Validar CUIT (formato argentino)
  static validarCUIT(cuit) {
    // Formato: XX-XXXXXXXX-X
    const regex = /^\d{2}-\d{8}-\d{1}$/;
    if (!regex.test(cuit)) {
      return false;
    }
    // Validación básica aprobada
    return true;
  }

  // Validar teléfono
  static validarTelefono(telefono) {
    // Aceptar números con o sin espacios, guiones, paréntesis
    const regex = /^[\d\s\-\(\)]{7,15}$/;
    return regex.test(telefono);
  }

  // Validar contraseña
  static validarContrasenia(contrasenia) {
    return contrasenia && contrasenia.length >= 6;
  }

  // Validar nombre de usuario
  static validarNombreUsuario(nombreUsuario) {
    return nombreUsuario && nombreUsuario.length >= 3;
  }

  // Validar campo requerido
  static validarRequerido(valor) {
    return (
      valor !== null && valor !== undefined && valor.toString().trim() !== ""
    );
  }

  // Validar número positivo
  static validarNumeroPositivo(numero) {
    return !isNaN(numero) && numero > 0;
  }

  // Validar fecha
  static validarFecha(fecha) {
    const date = new Date(fecha);
    return date instanceof Date && !isNaN(date);
  }

  // Validar fecha futura
  static validarFechaFutura(fecha) {
    const date = new Date(fecha);
    const ahora = new Date();
    return date > ahora;
  }

  // Validar rango de fechas
  static validarRangoFechas(fechaInicio, fechaFin) {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    return fin > inicio;
  }

  // Mostrar mensaje de error en formulario
  static mostrarError(elementId, mensaje) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.add("is-invalid");
      const feedback = element.nextElementSibling;
      if (feedback && feedback.classList.contains("invalid-feedback")) {
        feedback.textContent = mensaje;
      }
    }
  }

  // Limpiar mensajes de error
  static limpiarError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.remove("is-invalid");
    }
  }

  // Limpiar todos los errores de un formulario
  static limpiarErroresFormulario(formId) {
    const form = document.getElementById(formId);
    if (form) {
      const inputs = form.querySelectorAll(".is-invalid");
      inputs.forEach((input) => input.classList.remove("is-invalid"));
    }
  }

  // Validar formulario completo
  static validarFormulario(formId, validaciones) {
    let esValido = true;
    this.limpiarErroresFormulario(formId);

    for (const [campo, validacion] of Object.entries(validaciones)) {
      const elemento = document.getElementById(campo);
      if (!elemento) continue;

      const valor = elemento.value;
      const resultado = validacion.validador(valor);

      if (!resultado) {
        this.mostrarError(campo, validacion.mensaje);
        esValido = false;
      }
    }

    return esValido;
  }
}
