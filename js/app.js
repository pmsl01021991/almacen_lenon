
class Dashboard {

    constructor() {

        // Elementos principales
        this.pageTitle = document.querySelector(".topbar h1");
        this.welcomeTitle = document.querySelector(".welcome-section h2");
        this.welcomeDescription = document.querySelector(".welcome-section p");

        // Información del Dashboard
        this.dashboard = {
            title: "Control de almacén",
            description: "Administra las existencias, registra entregas y consulta los movimientos del almacén."
        };

        // Botones de acceso rápido
        this.quickButtons = document.querySelectorAll(".quick-button");

    }

    // Inicializar Dashboard
    iniciar() {

        this.actualizarDashboard();
        this.configurarBotones();

    }

    // Actualizar información del Dashboard
    actualizarDashboard() {

        if (
            this.pageTitle &&
            this.welcomeTitle &&
            this.welcomeDescription
        ) {

            this.pageTitle.textContent = "Dashboard";
            this.welcomeTitle.textContent = this.dashboard.title;
            this.welcomeDescription.textContent = this.dashboard.description;

        }

    }

    // Configurar botones de acceso rápido
    configurarBotones() {

        this.quickButtons.forEach(button => {

            button.addEventListener("click", () => {

                this.navegar(button);

            });

        });

    }

    // Navegar entre módulos
    navegar(button) {

        const buttonText = button.textContent.trim().toLowerCase();

        if (buttonText.includes("inventario")) {

            window.location.href = "inventario.html";

        } else if (buttonText.includes("entrada")) {

            window.location.href = "entrada.html";

        }

    }

}

// Inicializar cuando el DOM esté cargado
document.addEventListener("DOMContentLoaded", () => {

    const dashboard = new Dashboard();

    dashboard.iniciar();

});
