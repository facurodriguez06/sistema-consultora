// notifications.js - Sistema de notificaciones personalizado

class NotificationSystem {
  constructor() {
    this.createContainer();
  }

  createContainer() {
    // Crear contenedor de notificaciones si no existe
    if (!document.getElementById("notification-container")) {
      const container = document.createElement("div");
      container.id = "notification-container";
      document.body.appendChild(container);
    }
  }

  // Toast notification (reemplaza alert)
  showNotification(message, type = "info", duration = 4000) {
    const container = document.getElementById("notification-container");

    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;

    // Icono según tipo
    const icons = {
      success: "fa-check-circle",
      error: "fa-exclamation-circle",
      warning: "fa-exclamation-triangle",
      info: "fa-info-circle",
    };

    notification.innerHTML = `
      <i class="fas ${icons[type] || icons.info}"></i>
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;

    container.appendChild(notification);

    // Animar entrada
    setTimeout(() => notification.classList.add("show"), 10);

    // Auto-remover
    setTimeout(() => {
      notification.classList.remove("show");
      setTimeout(() => notification.remove(), 300);
    }, duration);
  }

  // Confirmación personalizada (reemplaza confirm)
  showConfirm(message, onConfirm, onCancel = null) {
    const modal = document.createElement("div");
    modal.className = "modal show confirm-modal";
    modal.innerHTML = `
      <div class="modal-dialog confirm-dialog">
        <div class="modal-header">
          <h3><i class="fas fa-question-circle"></i> Confirmación</h3>
        </div>
        <div class="modal-body">
          <p class="confirm-message">${message}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="confirm-cancel">
            <i class="fas fa-times"></i> Cancelar
          </button>
          <button class="btn btn-primary" id="confirm-ok">
            <i class="fas fa-check"></i> Confirmar
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Event listeners
    modal.querySelector("#confirm-ok").addEventListener("click", () => {
      modal.remove();
      if (onConfirm) onConfirm();
    });

    modal.querySelector("#confirm-cancel").addEventListener("click", () => {
      modal.remove();
      if (onCancel) onCancel();
    });

    // Click fuera del modal para cerrar
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.remove();
        if (onCancel) onCancel();
      }
    });
  }

  // Prompt personalizado
  showPrompt(message, defaultValue = "", onSubmit, onCancel = null) {
    const modal = document.createElement("div");
    modal.className = "modal show confirm-modal";
    modal.innerHTML = `
      <div class="modal-dialog confirm-dialog">
        <div class="modal-header">
          <h3><i class="fas fa-edit"></i> Ingrese información</h3>
        </div>
        <div class="modal-body">
          <p class="confirm-message">${message}</p>
          <input type="text" class="form-control mt-3" id="prompt-input" value="${defaultValue}" autofocus>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="prompt-cancel">
            <i class="fas fa-times"></i> Cancelar
          </button>
          <button class="btn btn-primary" id="prompt-ok">
            <i class="fas fa-check"></i> Aceptar
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const input = modal.querySelector("#prompt-input");
    input.focus();
    input.select();

    // Event listeners
    const submit = () => {
      const value = input.value;
      modal.remove();
      if (value && onSubmit) onSubmit(value);
      else if (onCancel) onCancel();
    };

    modal.querySelector("#prompt-ok").addEventListener("click", submit);
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") submit();
    });

    modal.querySelector("#prompt-cancel").addEventListener("click", () => {
      modal.remove();
      if (onCancel) onCancel();
    });
  }
}

// Instancia global
const notifications = new NotificationSystem();

// Funciones globales para fácil uso
function showSuccess(message) {
  notifications.showNotification(message, "success");
}

function showError(message) {
  notifications.showNotification(message, "error");
}

function showWarning(message) {
  notifications.showNotification(message, "warning");
}

function showInfo(message) {
  notifications.showNotification(message, "info");
}

function showConfirm(message, onConfirm, onCancel) {
  notifications.showConfirm(message, onConfirm, onCancel);
}

function showPrompt(message, defaultValue, onSubmit, onCancel) {
  notifications.showPrompt(message, defaultValue, onSubmit, onCancel);
}
