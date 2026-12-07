# Reto de Lectura 2027: registro de libros (prototipo)

Propuesta para reemplazar el Google Form de "Datos de libros". La idea es que registrar un libro tome un minuto y que haya menos errores que revisar.

**Para probarlo:** abrí https://rafaelzamora25.github.io/reto-lectura-registro/ (también funciona en el celular). Está en **versión de prueba**: pide la clave del grupo de prueba una vez por dispositivo, y lo que registres llega a una hoja de prueba privada (no a la del reto). Para volver al modo demostración, que no guarda nada fuera del navegador, basta con dejar `ENDPOINT` vacío al inicio de `index.html`.

## Qué cambia para quien registra

1. **Libro:** escribís parte del título, tal como aparece en tu edición, y elegís el libro de la lista (Open Library, Google Books y libros que ya registró alguien del grupo). Título, autor, páginas y año se llenan solos. El título sale en el idioma en que lo buscaste (si buscás "El extranjero" sale así; si buscás "L'étranger", también) y siempre se puede corregir. Si el libro no aparece, se ingresa a mano.
2. **Tu lectura:** páginas de tu edición, mes, formato, idioma en que lo leíste (ya viene marcado cuando la edición lo dice), cómo lo conseguiste y si lo tenías antes (obligatorio). La calificación es opcional. POC es opcional y personal; nadie lo revisa.
   - **Se llenan solos** (con opción de corregir en "Corregir"): tipo de libro (novela, cuentos, ensayo…), ficción o no ficción, géneros e idioma original según Wikidata, si fue traducción (comparando el idioma original con el idioma en que lo leíste), y género y nacionalidad de la persona autora.
   - **Autor/a:** sus datos salen de la ficha del libro en Wikidata, así que no hay que elegir entre personas con el mismo nombre. Si el libro no está en Wikidata, se busca por nombre y solo se usa si hay exactamente una persona escritora con ese nombre (queda marcado para revisión). Si no se encuentra, se pregunta el género y la nacionalidad, y solo la primera vez que alguien del grupo lee a esa persona.
3. Al guardar, la página muestra la línea lista para pegar en la hoja de retos, con el formato de la regla 12: `"Título", Autor`.
## Qué cambia para quien revisa

Cada lectura se marca para revisión solo si:

- las páginas difieren más de 30 % de la referencia o pasan de 1500,
- el libro o el/la autor/a se ingresó a mano, o el/la autor/a se identificó solo por el nombre,
- alguien cambió el género que traía Wikidata,
- los datos del autor no coinciden con la lista del grupo.

Todo lo demás no necesita revisión a mano.

## Cómo se conectaría a la hoja (versión real)

La página no escribe en ninguna hoja que la gente pueda editar. Las lecturas llegan a una hoja protegida mediante un Apps Script (`apps-script/Code.gs`), igual que ahora llegan las respuestas del Form:

- **Lecturas:** una fila por lectura (reemplaza "Datos de libros").
- **Autores:** una fila por autor/a. Es la lista oficial del grupo y los administradores pueden corregirla.
- **Jugadores:** los nombres, para que cada persona elija el suyo.

El acceso es con una **clave del grupo** que se escribe una vez en cada dispositivo. En este repositorio público no hay nombres, correos ni enlaces a las hojas.

Pasos para conectarlo: en la hoja, *Extensiones → Apps Script*, pegar `Code.gs`, crear la propiedad `CLAVE` (*Configuración del proyecto → Propiedades de la secuencia de comandos*) y publicar como *Aplicación web* (ejecutar como yo, acceso: cualquier persona). Luego poner esa URL en `RETO_CONFIG.ENDPOINT`, al inicio de `index.html`.

## Pendiente de decidir

- La regla para autores con varias nacionalidades (Wikidata a veces registra más de una).
- Si "tipo de libro" (novela, cuentos, ensayo…) más los géneros de Wikidata alcanzan para la infografía, o si se mantiene alguna clasificación propia del grupo.
