# 🏥 Documentación Técnica: Sistema Médico IPS Nick Astaiza

¡Felicidades! Tienes en tus manos un proyecto de desarrollo web **Full-Stack** (que abarca tanto el "frente" gráfico como el "respaldo" de datos). Esta guía te servirá de mapa para estudiar y entender cómo funciona tu aplicación línea por línea.

---

## 🏗️ 1. Arquitectura del Proyecto (¿Cómo está dividido?)

El proyecto sigue una arquitectura clásica cliente-servidor, que está separada en tres grandes piezas:

### 🖥️ A. El Servidor y la Base de Datos (Backend `app.js` y `server.js`)
*   **`server.js`**: Piensa en este archivo como un pequeño campo de pruebas. Su único propósito es hacer una conexión súper rápida a MongoDB Atlas, escribir, leer y eliminar un dato falso para comprobar que tu internet y tu contraseña funcionan. Nada más.
*   **`app.js`**: Este es el **motor principal de tu sistema**. Utiliza una librería llamada `Express` para levantar un servidor web propio en el puerto 3000 de tu computadora (`http://localhost:3000`). Aquí adentro es donde el código está escuchando peticiones de tu navegador web para guardar, mandar, editar o borrar información real en la base de datos de tu clínica.

### 🌐 B. La Lógica en el Navegador (Frontend `public/main.js`)
*   **`main.js`**: Este es el "cerebro" detrás de la pantalla para el usuario. Es el que está atento cada vez que das clic en "Guardar", "Eliminar" o "Editar". Extrae la información de los cuadros de texto que llenaste, y se la avienta (usando la función de javascript `fetch()`) al servidor `app.js` por debajo de la mesa para que este a su vez lo guarde en internet.

### 🎨 C. La Interfaz Gráfica (Frontend `public/index.html` y CSS)
*   **`index.html`**: Es simplemente el esqueleto o los andamios visuales que el usuario ve: los botones, los menús, las tablas y las tarjetas blancas. Está adornado con estilos modernos, pero por sí solo es "tonto", necesita a `main.js` para procesar la información.

---

## ☁️ 2. El corazón en la nube: MongoDB Atlas

Anteriormente tu proyecto intentaba guardar datos localmente dentro de tu disco duro. Al mutar a **MongoDB Atlas**, le dijimos al Servidor (`app.js`) que mandara los datos por internet.

**El enlace con el que te conectas:**
```javascript
const url = 'mongodb://admin:Condor1002877424@ac-mwmv...'
```
*Curiosidad Técnica:* Tuvimos que usar la conexión "Clásica" en vez de la versión corta `+srv`, porque tu red local estaba bloqueando los protocolos de red avanzados (DNS SRV). Al hacer esto, le ordenamos directo al código en Node.js que hablara frontalmente con los "Shards" (Pedacitos de servidor) de la red en la nube que MongoDB te dio sin usar el convertidor de caminos local de tu computadora.

---

## 🔄 3. El Funcionamiento CRUD (El núcleo del proyecto)

Toda aplicación web del mundo obedece al concepto fundamental **CRUD**. Significa **C**reate (Crear), **R**ead (Leer), **U**pdate (Actualizar) y **D**elete (Eliminar). 

Mira cómo lo hace tu código entre las tres partes del proyecto:

### 🟢 1. Create (POST) - Crear / Guardar Datos
Cuando el usuario entra a `main.js` y llena un formulario, enviamos un método llamado **POST**. 
*En `app.js`:* Recibe el cuerpo de la página web (`req.body`) y corre `db.collection('pacientes').insertOne(paciente)` para insertarlo en la nube permanentemente.

### 🔵 2. Read (GET) - Leer / Obtener Datos
Cada vez que abres una sección en tu Dashboard o cambias de pestaña en tu pantalla web, tu pantalla envía un **GET**.
*En `app.js`:* Este dice "tráeme todo" con `db.collection('citas').find().toArray()`, agarrando todo lo escrito en la base de datos de internet y enviándolo al HTML para llenar las tablas visuales usando mapas (`map`) en Javascript.

### 🟡 3. Update (PUT) - Actualizar / Editar Datos
Cuando le das clic al recién agregado Botón Naranjo/Amarillo (Lápiz). Tu computadora agarra el ID especial que Mongo le dio a ese elemento y usa un método **PUT**.
*En `app.js`:* Usa el comando avanzado `$set: req.body` que significa *"Busca a este paciente específico y métale solo los valores nuevos que te mando, respeta los demás."*

### 🔴 4. Delete (DELETE) - Eliminar Datos
Al pulsar el Botón Rojo (Basurero). Vuelve a agarrar el ID y lo manda como verbo **DELETE**.
*En `app.js`:* Utiliza el código `db.collection('facturas').deleteOne({ _id: new ObjectId(id) })` que funciona como un láser quirúrgico: le dice a Atlas que borre permanentemente de la existencia ese ID único para no gastar espacio en la nube innecesariamente.

---

## 👩‍🎓 4. ¿Cómo estudiarlo tú solo?

Si te vas a sentar a analizar tu código para una sustentación, te recomiendo revisar el flujo y conectividad de esta manera:

1.   **Abre `index.html`** y dirígete a las líneas 200 a 250, y busca el formulario de "Guardar Paciente". Fíjate que en la etiqueta dice `<form onsubmit="guardarPaciente(event)">`. Ahí descubrirás que al presionar el botón azul y confirmarse el guardado, la página web salta de inmediato a `main.js`.
2.   **Abre `main.js`** y busca la función `guardarPaciente()` o `editarPaciente()`. Verás cómo recoge valores con el comando `document.getElementById('p-nombre').value`, empaca todos estos pedacitos de texto en un bloque llamado "body", mira si debe guardarlo nuevo o editar el anterior (usando las condiciones `PUT` o `POST`), y envía el bloque como paquete hacia la dirección secreta de la API que abriste localmente.
3.   **Por último, abre `app.js`** y busca la línea que dice `app.post('/api/pacientes...`. Ese es el "Orejero" final que atrapó el paquete de main.js y usó las configuraciones directas de Mongo Atlas para enviarlo arriba y dejarlo allá para siempre.

¡No importa si se desconecta internet, mientras guardes esta forma de arquitectura de 3 capas siempre sabrás dónde está la lógica y dónde están los adornos estéticos! 🚀
