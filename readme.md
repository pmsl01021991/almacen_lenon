Paso 1. Instalar Firebase CLI
Vamos a hacerlo desde VS Code, sin necesidad de Android Studio ni de configurar servidores locales.

1. Abre VS Code y abre la carpeta ALMACEN_MEGAESTRUCTURA.

2. Abre la terminal:
- Menú Terminal.
- Selecciona New Terminal (Nueva terminal).
3. Ejecuta este comando:
npm install -g firebase-tools


Esto instala las herramientas oficiales de Firebase para publicar tu proyecto.

Paso 1. Crear el proyecto en Firebase
1. Ingresa a Firebase Console.
2. Inicia sesión con pmsl01021991@gmail.com.
3. Haz clic en Crear un proyecto.
4. Coloca como nombre: almacen-lenon.
5. Continúa con la creación del proyecto.

Paso 2. Iniciar sesión en Firebase
En la misma terminal de VS Code ejecuta:
firebase login


1. Se abrirá una ventana del navegador.
2. Selecciona tu cuenta de Google.
3. Autoriza el acceso a Firebase CLI.
4. Regresa a VS Code.
Si todo sale bien, la terminal indicará que has iniciado sesión correctamente.
Paso 3. Verificar la sesión
Ejecuta:
firebase projects:list


Esto mostrará los proyectos de Firebase asociados a tu cuenta.

Ahora ejecuta:

firebase init hosting

C:\ALMACEN LENON\ALMACEN_MEGAESTRUCTURA> firebase init hosting

     ######## #### ########  ######## ########     ###     ######  ########
     ##        ##  ##     ## ##       ##     ##  ##   ##  ##       ##
     ######    ##  ########  ######   ########  #########  ######  ######
     ##        ##  ##    ##  ##       ##     ## ##     ##       ## ##
     ##       #### ##     ## ######## ########  ##     ##  ######  ########

You're about to initialize a Firebase project in this directory:

  C:\ALMACEN LENON\ALMACEN_MEGAESTRUCTURA

Before we get started, keep in mind:

  * You are currently outside your home directory

? Are you ready to proceed? (Y/n)

Escribe:
Y

✔ Are you ready to proceed? Yes

=== Project Setup

First, let's associate this project directory with a Firebase project.
You can create multiple project aliases by running firebase use --add, 

? Please select an option:
❯ Use an existing project
  Create a new project
  Add Firebase to an existing Google Cloud Platform project
  Don't set up a default project

↑↓ navigate • ⏎ select

Aquí selecciona la primera opción:

Seleccionar
 Use an existing project
1. Presiona Enter.
2. Aparecerá la lista de tus proyectos de Firebase.
3. Selecciona el proyecto que acabas de crear.

Si aparece, continuamos con:
firebase init hosting

Cuando aparezca esta pregunta:
Are you ready to proceed? (Y/n)


Escribe Y y presiona Enter.

✔ Are you ready to proceed? Yes

=== Project Setup

First, let's associate this project directory with a Firebase project.
You can create multiple project aliases by running firebase use --add, 

? Please select an option:
❯ Use an existing project
  Create a new project
  Add Firebase to an existing Google Cloud Platform project
  Don't set up a default project

↑↓ navigate • ⏎ select

Estás en la pantalla correcta.
1. Deja seleccionada la opción Use an existing project.
2. Presiona Enter.
3. Te aparecerá la lista de proyectos de Firebase.
4. Selecciona almacen-lenon y presiona Enter.

=== Hosting Setup

Your public directory is the folder (relative to your project directory) that
will contain Hosting assets to be uploaded with firebase deploy. If you
have a build process for your assets, use your build's output directory.

? What do you want to use as your public directory? (public)

aquí debes escribir:
.

Solo un punto, y presiona Enter.

✔ What do you want to use as your public directory? .
? Configure as a single-page app (rewrite all urls to /index.html)? (Y/n)

elecciona No. Escribe:
n


Y presiona Enter.

? Set up automatic builds and deploys with GitHub? (Y/n)

selecciona No por ahora:
n


Presiona Enter.

+  Wrote 404.html
? File index.html already exists. Overwrite? (y/N)

Aquí es importante no sobrescribir tu página principal.

Escribe:
n


Y presiona Enter.

=== Agent Skills Setup
If you are using an AI coding agent, Firebase Agent Skills make it an expert at Firebase.
? Would you like to install agent skills for Firebase? (Y/n)

elecciona No:
n


Presiona Enter.

✔ Would you like to install agent skills for Firebase? No

+  Wrote configuration info to firebase.json
+  Wrote project information to .firebaserc
+  Wrote .gitignore

+  Firebase initialization complete!
PS C:\ALMACEN LENON\ALMACEN_MEGAESTRUCTURA> 

## ULTIMO PASO:

Ya conectamos tu carpeta local con el proyecto almacen-lenon. Además, se crearon estos archivos:
- firebase.json: configuración de Hosting.
- .firebaserc: vinculación con tu proyecto Firebase.
- .gitignore: archivos que Git debe ignorar.
Siguiente paso: publicar tu sistema
En la misma terminal ejecuta:

firebase deploy --only hosting

$env:GOOGLE_APPLICATION_CREDENTIALS="C:\Users\ALMACEN\almacen-lenon-firebase-adminsdk-fbsvc-6159ff1465.json"

node migrar-inventario-firestore.js

https://almacen-lenon.web.app


Presiona Enter y espera a que termine.

# SI NO TE SALE EL CORREO EXACTO DESLOGUEATE PRIMERO:

Eso explica por qué no encuentras el proyecto: probablemente el proyecto de Firebase está asociado a la otra cuenta de Google.
Vamos a solucionarlo
Primero, cierra la sesión actual de Firebase:
firebase logout


Luego inicia sesión con la cuenta que utilizas para tu proyecto:
firebase login


Cuando se abra el navegador, inicia sesión con la cuenta Google que tiene tu proyecto de Firebase.

Después ejecuta:
firebase projects:list


Así comprobaremos si aparece el proyecto.

# GUÍA DE CONFIGURACIÓN DEL ENTORNO DE DESARROLLO EN WINDOWS

Esta guía contiene los pasos necesarios para preparar una computadora nueva (PC o laptop) para trabajar con proyectos web que utilizan Node.js, Express, MySQL y Git.

---

## 1. INSTALACIÓN DE GIT

Git permite controlar las versiones del código y trabajar con repositorios de GitHub.

**Descarga oficial:**

https://git-scm.com/install/windows

### Configuración durante la instalación

Se recomienda utilizar las siguientes opciones:

| Pantalla | Configuración |
|---|---|
| Select Components | Opciones predeterminadas |
| Start Menu Folder | Git |
| Default Editor | Visual Studio Code |
| Initial Branch | Override default branch name: `main` |
| PATH Environment | Git from the command line and also from 3rd-party software |
| SSH Executable | Use bundled OpenSSH |
| HTTPS Transport | Use the native Windows Secure Channel library |
| Line Endings | Checkout Windows-style, commit Unix-style |
| Terminal Emulator | Use MinTTY |
| Default Behavior of git pull | Merge |
| Credential Helper | Git Credential Manager |
| Extra Options | Enable file system caching |
| Symbolic Links | Desmarcado |

### Comprobar instalación

Abrir la terminal de VS Code y ejecutar:

```bash
git --version
```

### Configurar identidad de Git

Reemplazar los datos por los correspondientes a la cuenta de GitHub:

```bash
git config --global user.name "TU_NOMBRE"
git config --global user.email "TU_CORREO"
```

---

## 2. INSTALACIÓN DE NODE.JS Y NPM

Node.js permite ejecutar JavaScript desde el entorno del servidor y npm permite administrar las dependencias del proyecto.

**Descarga oficial:**

https://nodejs.org/

### Instalación

1. Ingresar a la página oficial.
2. Descargar la versión LTS.
3. Seleccionar Windows Installer (.msi).
4. Seleccionar arquitectura x64 para equipos Intel o AMD compatibles.
5. Ejecutar el instalador.
6. Mantener las opciones predeterminadas.

### Componentes que deben instalarse

- Node.js runtime.
- npm package manager.
- Online documentation shortcuts.
- Add to PATH.

En la pantalla Tools for Native Modules, dejar desmarcada la opción de instalación automática de herramientas adicionales, salvo que algún proyecto las necesite.

### Comprobar instalación

```bash
node -v
npm -v
```

Ambos comandos deben mostrar sus respectivas versiones.

**IMPORTANTE:** Si Node.js no es reconocido, cerrar completamente VS Code y volver a abrirlo para actualizar las variables de entorno.

---

## 3. CONFIGURACIÓN DE POWERSHELL PARA NPM

En algunas computadoras Windows, PowerShell bloquea la ejecución del archivo `npm.ps1`.

El error puede indicar:

`La ejecución de scripts está deshabilitada en este sistema`.

Para solucionarlo, ejecutar en PowerShell:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Si solicita confirmación, escribir:

```powershell
Y
```

Esta configuración permite ejecutar scripts locales y mantiene restricciones para scripts descargados sin firma.

Cerrar y abrir nuevamente la terminal.

Comprobar:

```bash
npm -v
```

Alternativa sin modificar la política de ejecución:

```powershell
npm.cmd install
```

---

## 4. INSTALACIÓN DE NODEMON

Nodemon permite reiniciar automáticamente el servidor Node.js cuando se detectan cambios en los archivos.

### Instalación global

Para utilizar Nodemon desde diferentes proyectos de la computadora:

```bash
npm install -g nodemon
```

Comprobar:

```bash
nodemon -v
```

### Instalación local (recomendada para proyectos compartidos)

Dentro de la carpeta del proyecto:

```bash
npm install --save-dev nodemon
```

La instalación local queda registrada en el `package.json` y permite que otros desarrolladores recuperen la misma dependencia mediante `npm install`.

---

## 5. INSTALACIÓN DE MYSQL SERVER

MySQL Server es el motor encargado de almacenar y administrar las bases de datos.

**Descarga oficial:**

https://dev.mysql.com/downloads/installer/

### Instalación

1. Descargar MySQL Installer.
2. Ejecutar el instalador.
3. Seleccionar la instalación de MySQL Server.
4. Configurar el servidor para uso local.
5. Mantener el puerto predeterminado `3306`, salvo que exista un conflicto.
6. Configurar el usuario administrador `root`.
7. Establecer una contraseña segura.
8. Finalizar la configuración.
9. Verificar que el servicio MySQL esté iniciado.

**IMPORTANTE:** Guardar la contraseña de root en un lugar seguro. No compartirla ni subirla a GitHub.

---

## 6. INSTALACIÓN DE DBEAVER COMMUNITY

DBeaver permite administrar bases de datos mediante una interfaz gráfica.

**Descarga oficial:**

https://dbeaver.io/download/

### Instalación

1. Descargar DBeaver Community.
2. Seleccionar Windows x64.
3. Ejecutar el instalador.
4. Mantener las opciones predeterminadas.
5. Finalizar la instalación.

### Crear conexión con MySQL

1. Abrir DBeaver.
2. Seleccionar New Database Connection.
3. Elegir MySQL.
4. Configurar los siguientes datos:

| Parámetro | Valor |
|---|---|
| Host | localhost |
| Port | 3306 |
| Database | Nombre de la base de datos |
| Username | root |
| Password | Contraseña configurada |

5. Descargar el controlador JDBC si DBeaver lo solicita.
6. Seleccionar Test Connection.
7. Si la conexión es correcta, pulsar Finish.

---

## 7. CONFIGURACIÓN DE VISUAL STUDIO CODE

**Descarga oficial:**

https://code.visualstudio.com/

Instalar VS Code y abrir la carpeta del proyecto.

### Configuración para abrir localhost fuera de VS Code

Para evitar que los enlaces localhost se abran dentro del navegador integrado:

1. Presionar `Ctrl + Shift + P`.
2. Buscar `Preferences: Open Settings (UI)`.
3. En el buscador de configuraciones escribir:

```text
open localhost links
```

4. Buscar la opción:

`Workbench › Browser: Open Localhost Links`

5. Desmarcar la opción.

De esta manera, los enlaces localhost se abrirán en el navegador externo.

---

## 8. INSTALACIÓN DE DEPENDENCIAS DEL PROYECTO

Cuando se descarga o clona un proyecto desde GitHub, normalmente no se incluye la carpeta `node_modules`.

Para recuperar las dependencias declaradas en `package.json`, abrir la terminal en la carpeta raíz del proyecto y ejecutar:

```bash
npm install
```

Esto instalará los paquetes necesarios, por ejemplo:

- express
- cors
- dotenv
- mysql2
- nodemon

Las dependencias deben estar declaradas en el `package.json`.

**IMPORTANTE:** No es necesario instalar individualmente los paquetes que ya están declarados en el proyecto.

---

## 9. CONFIGURACIÓN DE VARIABLES DE ENTORNO

Si el proyecto utiliza un archivo `.env`, verificar que exista en la carpeta raíz.

Ejemplo:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=TU_CONTRASEÑA
DB_NAME=nombre_base_datos
DB_PORT=3306
```

Los nombres deben coincidir con los que utiliza el código del backend.

No publicar el archivo `.env` en GitHub. Agregarlo al `.gitignore`.

---

## 10. EJECUTAR EL PROYECTO

Una vez instalados los programas y las dependencias:

### Paso 1. Abrir el proyecto

Abrir la carpeta raíz desde Visual Studio Code.

### Paso 2. Instalar dependencias

```bash
npm install
```

### Paso 3. Comprobar MySQL

Verificar que el servicio MySQL esté iniciado y que la base de datos exista.

### Paso 4. Ejecutar el servidor

```bash
npm run dev
```

El proyecto debería iniciar mediante Nodemon.

Si el servidor utiliza el puerto 3000, se puede acceder desde:

```text
http://localhost:3000
```

---

## 11. COMANDOS ÚTILES DE VERIFICACIÓN

Ejecutar los siguientes comandos para comprobar que el entorno está correctamente preparado:

```bash
git --version
node -v
npm -v
nodemon -v
```

Para comprobar las dependencias del proyecto:

```bash
npm list --depth=0
```

Para iniciar el proyecto:

```bash
npm run dev
```

---

## 12. RESUMEN DEL ORDEN DE INSTALACIÓN

| N.º | Programa / Configuración | Alcance |
|---|---|---|
| 1 | Git | Global |
| 2 | Node.js | Global |
| 3 | npm | Incluido con Node.js |
| 4 | PowerShell RemoteSigned | Usuario Windows |
| 5 | Nodemon | Global o local |
| 6 | MySQL Server | Global |
| 7 | DBeaver Community | Global |
| 8 | Visual Studio Code | Global |
| 9 | Dependencias con npm install | Por proyecto |
| 10 | Variables de entorno (.env) | Por proyecto |

**RECOMENDACIÓN FINAL**

Cuando se trabaje en una computadora nueva, seguir este orden para evitar errores por falta de programas, dependencias o servicios.

No modificar la arquitectura ni los archivos funcionales del proyecto únicamente por problemas de configuración del entorno.

Cada proyecto puede tener dependencias, variables de entorno, puertos y configuraciones de base de datos diferentes. Revisar siempre su `package.json`, `.env.example` y README antes de ejecutarlo.