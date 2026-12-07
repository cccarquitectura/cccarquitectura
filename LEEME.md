# Web de CCC Arquitectura · guía de puesta en marcha

Sitio estático (HTML + CSS + JS), gratis en GitHub Pages con tu dominio.
Haz los pasos en este orden.

---

## 1. Fotos y vídeos

Ya están colocadas todas las fotos y los vídeos (carpeta `video/`). Si quieres cambiar una foto,
sustituye el archivo en `img/` (y su copia pequeña en `img/mini/`) manteniendo exactamente el mismo nombre.

<!-- guía original -->

En `img/` hay imágenes **de relleno** (gris claro con el texto "SUSTITUIR: nombre.jpg"). Tienen el mismo
nombre y proporción que las fotos originales de tu WordPress. Solo hay que reemplazarlas:

    img/            → las fotos grandes (todas sueltas, sin subcarpetas)
    img/mini/       → las mismas fotos (se usan en las galerías)
    img/logos/      → los 4 logos (letras-blancas.png, letras-negras.png,
                      letras-blancas-1-e1683634008920.png, logoCCCA-200x200.png)

Reglas importantes:
- **El nombre del archivo debe ser exactamente el mismo** (mayúsculas, guiones y extensión incluidos).
  Si la foto se llama `03-cocina-mama.jpg`, sustituye `img/03-cocina-mama.jpg`.
- Copia y pega tus fotos encima y elige "Reemplazar". Si tu descarga viene en carpetas
  tipo `2023/05/...`, saca los archivos de ahí y déjalos sueltos en `img/`.
- En `img/mini/` pon las mismas fotos. Si pesan mucho (más de 1 MB cada una), redúcelas antes
  (por ejemplo a 900 px de ancho con cualquier editor o con https://squoosh.app) para que las
  galerías carguen rápido. En `img/` basta con unos 2000 px de ancho.
- Si alguna foto no la tienes, déjala de relleno: la web funciona igualmente.
- La lista completa de nombres está en `herramientas/imagenes.json`.

---

## 2. Activar el formulario de contacto (Web3Forms, gratis)

El formulario ya está montado. Solo falta tu clave:

1. Entra en https://web3forms.com y escribe el email donde quieres recibir los mensajes.
2. Te llega un correo con tu **Access Key**. Cópiala.
3. Abre `contacto/index.html` con el Bloc de notas (o cualquier editor) y busca:

       <input type="hidden" name="access_key" value="TU_CLAVE_WEB3FORMS">

   Cambia `TU_CLAVE_WEB3FORMS` por tu clave, dejando las comillas:

       <input type="hidden" name="access_key" value="a1b2c3d4-xxxx-xxxx-xxxx-xxxxxxxxxxxx">

4. Sube la web y envíate un mensaje de prueba desde la página de Contacto.

Notas:
- La clave puede ser pública, no pasa nada porque se vea en GitHub.
- Mientras la clave sea `TU_CLAVE_WEB3FORMS`, al pulsar Enviar se abre el correo del visitante con
  el mensaje ya escrito para `info@cccarquitectura.com`. Así no se pierde ningún contacto.
- El plan gratuito tiene un límite mensual de envíos (compruébalo en su web).
- Ya incluye antispam (campo trampa). Si recibes spam, activa el captcha desde el panel de Web3Forms.
- Si prefieres otro servicio (Formspree, Getform...), hay que cambiar el `action` del formulario
  y el código de envío en `js/main.js`.

---

## 3. Subir la web a GitHub y publicarla

1. Crea un repositorio **público** en GitHub.
2. Sube **el contenido** de esta carpeta (no la carpeta entera): en la raíz del repositorio deben
   estar directamente `index.html`, `css/`, `img/`, `CNAME`, etc.
3. Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`.
4. Settings → Pages → *Custom domain*: escribe `cccarquitectura.com` y, cuando el DNS funcione,
   marca *Enforce HTTPS*. (El archivo `CNAME` ya está incluido.)

## 4. Apuntar el dominio (hazlo el último)

En el DNS del dominio:

    A      @    185.199.108.153
    A      @    185.199.109.153
    A      @    185.199.110.153
    A      @    185.199.111.153
    CNAME  www  TUUSUARIO.github.io

Borra los registros A antiguos que apuntaban al hosting de WordPress. Comprueba que las IP siguen
vigentes en la documentación de GitHub Pages. Tarda de minutos a unas horas.
**Hazlo solo cuando las fotos y el formulario estén listos.**

---

## Probarla en tu ordenador
Doble clic en `index.html` funciona, pero las fuentes solo se ven bien con un servidor local:

    python3 -m http.server 8000      (y abre http://localhost:8000)

Las direcciones quedan sin `.html`: `/`, `/el-estudio/`, `/proyectos/`, `/contacto/`...
