
# Aplicación Web Smart Home

* **Autor:** Cristian Romero
* **Última actualización:** 17/12/2026
* **Versión:** 1.0.0

## Introducción

Este proyecto consiste en una aplicación web de domótica que permite controlar los artefactos eléctricos del hogar desde el navegador. El sistema soporta dos tipos de dispositivos según su funcionamiento: actuadores de dos estados del tipo ON-OFF y actuadores de rango variable del tipo selectores de nivel.
Por defecto, el dashboard inicializa con dos lámparas (ON-OFF) y con un ventilador de velocidad regulable, permitiendo operar sobre ellos. También cuenta con un botón que permite agregar un dispositivo y otro botón que permite eliminar un dispositivo.

<p align="center">
    <img src="src/frontend/static/images/dashboard_smarthome.png" width="100%">
</p>


## Puesta en marcha

A continuación se describen los pasos para preparar el entorno y poner en marcha la aplicación en una máquina local.

<details><summary><b>Pasos Necesarios</b></summary><br>

### Descarga e Instalación de dependencias

El sistema se ejecuta en contenedores aislados de docker por lo que únicamente se necesita tener instalado **Docker** y **Docker Compose**

Las herramientas necesarias según el sistema operativo se pueden descargar de los siguientes links:

- [Descargar Docker Desktop (Windows / Mac / Linux)](https://docs.docker.com/get-docker/)
- [Instalar Docker Compose](https://docs.docker.com/compose/install/)

### Descarga del proyecto

Para descargar el proyecto se debe clonar el repositorio ejecutando el siguiente comando en la terminal.

```git clone https://github.com/CristianRCE/app-fullstack-base-2026-i11```

### Ejecución del Sistema IoT

Desde la raíz del proyecto (donde se encuentra el archivo `docker-compose.yml`), se deben activar los servicios con la siguiente sentencia:

```docker compose up```

Una vez iniciados los contenedores, se pueden acceder a los servicios desde el navegador:
- **Cliente Web (Dashboard):** [http://localhost:8000](http://localhost:8000)
- **Administrador de Base de Datos (PHPMyAdmin):** [http://localhost:8001](http://localhost:8001)

</details>

## Detalles de la aplicación

A continuación se detalla el funcionamiento interno de la aplicación, el flujo de datos y las validaciones.

<details><summary><b>Detalles de la aplicación</b></summary><br>

### FRONT END

El cliente web es una *Single Page Application* (SPA) desarrollada en **Typescript** (compilado automáticamente a Javascript) y maquetada con **Material Design**. Se comunica de forma asíncrona con el servidor en NodeJS mediante peticiones HTTP (AJAX) intercambiando objetos en formato JSON.

Desde la interfaz gráfica el usuario puede:
1. **Visualizar dispositivos:** Mediante tarjetas en el dashboard.
2. **Controlar estados:** Alternar interruptores ON-OFF o deslizar el selector de velocidades.
3. **Gestionar dispositivos:** Abrir ventanas modales para dar de alta nuevos artefactos o dar de baja equipos existentes.

### AGREGAR UN DISPOSITIVO 

Para incorporar un nuevo dispositivo al sistema, se debe hacer click en el botón **"Agregar dispositivo"** en el dashboard. Se desplegará un modal donde se requiere ingresar los siguientes campos `name`, `description`, `state` y `type`:

<p align="center">
    <img src="src/frontend/static/images/modal_agregar.png" width="50%">
</p>

> **Regla de carga:** Si el dispositivo es **ON-OFF (`type: 0`)**, su estado inicial solo puede ser `0` o `1`. Si es de **rango variable (`type: 1`)**, admite valores enteros entre `0` y `4`. En caso de no respetarse estas reglas, el backend rechazará la petición y no se realizará el INSERT en la base de datos para registrar el nuevo artefacto.

### ELIMINAR UN DISPOSITIVO

Para eliminar un dispositivo del sistema, se debe hacer click en el botón **"Eliminar dispositivo"** y una vez abierto el modal se debe ingresar un identificador numérico (`id`).

> **Observaciones importantes:**
> 1. **NO se debe eliminar los dispositivos con `id` `1`,`2` y `3`**, ya que corresponden a tarjetas precargadas por defecto en el sistema.
> 2. Como el campo `id` es autoincremental en la base de datos, al crear un dispositivo nuevo se debe consultar qué identificador se le asignó realizando una petición `GET /devices` utilizando postman antes de proceder a eliminarlo.

<p align="center">
    <img src="src/frontend/static/images/get_postman.png">
</p>


<br>
<p align="center">
<img src="src/frontend/static/images/modal_eliminar.png" width="50%" >
</p>

### BASE DE DATOS

La persistencia de datos se gestiona mediante un motor **MySQL**, que al iniciarse por primera vez ejecuta el script `db/dumps/smart_home.sql`. Este script crea la base de datos `smart_home`, define la tabla `Devices` e inserta tres registros iniciales para operar inmediatamente sobre el tablero:

```sql
INSERT INTO `Devices` (`id`, `name`, `description`, `state`, `type`) VALUES
(1, 'Lampara 1', 'Luz living', 1, 0),
(2, 'Lampara 2', 'Luz cocina', 0, 0),
(3, 'Ventilador 1', 'Velador living', 1, 1);
```


### BACK END y API REST:

El servidor está desarrollado en **NodeJS** (Express) y actúa como intermediario entre el cliente web y MySQL. Antes de ejecutar cualquier consulta SQL, se aplica una serie de validaciones sobre los datos recibidos.

<details><summary><b>Endpoints disponibles</b></summary><br>

#### 1. Obtener todos los dispositivos
Devuelve un listado completo de dispositivos registrados en la base de datos junto con sus estados actuales.

- **URL:** `http://localhost:8000/devices`
- **Método:** `GET`


#### 2. Modificar el estado de un dispositivo

Actualiza el campo `state` para el dispositivo especificado por parámetro en la URL.  
- **URL:** `http://localhost:8000/devices/:id`
- **Método:** `POST`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "state": 3,
    "type": 1
}
```
- **Validaciones aplicadas:**
  1. Verifica que `state` y `type` no sean nulos ni indefinidos.
  2. Valida que `type` sea estrictamente `0` o `1`.
  3. Si `type === 0` (ON-OFF), exige que `state` sea `0` o `1`.
  4. Si `type === 1` (Selector), exige que `state` esté en el rango entero `[0, 4]`.
- **Respuestas:** `200 OK` si se actualizó correctamente, o `400 Bad Request` si falla alguna validación.

#### 3. Agregar un nuevo dispositivo

- **URL:** `http://localhost:8000/devices`
- **Método:** `POST`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "name": "Aire Acondicionado",
    "description": "Dormitorio principal",
    "state": 1,
    "type": 0
}
```
- **Validaciones aplicadas:**
  1. Verifica que ninguno de los campos (`name`, `description`, `state`, `type`) llegue vacío o nulo.
  2. Valida que `type` sea `0` o `1`.
  3. Comprueba coherencia de rango: `state` en `{0, 1}` para `type: 0`, o `state` en `[0..4]` para `type: 1`.
- **Respuestas:** `200 OK` / `201 Created` tras el `INSERT`, o `400 Bad Request` ante datos inválidos.

#### 4. Eliminar un dispositivo
Elimina permanentemente un registro de la base de datos según su identificador.

- **URL:** `http://localhost:8000/devices/:id`
- **Método:** `DELETE`
- **Validaciones aplicadas:**
  1. Comprueba previamente que el `id` recibido por parámetro exista en la tabla `Devices` antes de ejecutar el `DELETE`.
- **Respuestas:** `200 OK` si el registro fue eliminado, o `404 Not Found` / `400 Bad Request` si el `id` no existe.

</details>

### Organización del proyecto

En la siguiente ilustración podés ver cómo está organizado el proyecto para que tengas en claro qué cosas hay en cada lugar.

```sh
├── db                          # directorio de la DB
│   ├── data                    # estructura y datos de la DB
│   └── dumps                   # directorio de estructuras de la DB
│       └── smart_home.sql      # estructura con la base de datos "smart_home"
├── doc                         # documentacion general del proyecto
└── src                         # directorio codigo fuente
│   ├── backend                 # directorio para el backend de la aplicacion
│   │   ├── index.js            # codigo principal del backend
│   │   ├── mysql-connector.js  # codigo de conexion a la base de datos
│   │   ├── package.json        # configuracion de proyecto NodeJS
│   │   └── package-lock.json   # configuracion de proyecto NodeJS
│   └── frontend                # directorio para el frontend de la aplicacion
│       ├── js                  # codigo javascript que se compila automáticamente
│       ├── static              # donde alojan archivos de estilos, imagenes, fuentes, etc.
│       ├── ts                  # donde se encuentra el codigo TypeScript a desarrollar
│       └── index.html          # archivo principal del cliente HTML
├── docker-compose.yml          # archivo donde se aloja la configuracion completa
├── README.md                   # este archivo
├── CHANGELOG.md                # archivo para guardar los cambios del proyecto
├── LICENSE.md                  # licencia del proyecto
```
</details>