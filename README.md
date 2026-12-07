# Reto de Lectura 2027: registro de libros (prototipo)

Propuesta para reemplazar el Google Form de "Datos de libros". La idea es que registrar un libro tome un minuto y que haya menos errores que revisar.

**Para probarlo:** abrí https://rafaelzamora25.github.io/reto-lectura-registro/ (también funciona en el celular). Está en **modo demostración**: lo que registres queda solo en tu navegador y no llega a ninguna hoja.

## Qué cambia para quien registra

1. **Libro:** elegís el idioma en que lo leíste (se recuerda para la próxima vez), escribís parte del título y elegís el libro de la lista (Open Library, Google Books y libros que ya registró alguien del grupo). Título, autor, páginas y año se llenan solos. El título aparece como en una edición en ese idioma; si no hay una confiable, se usa el título original, y siempre se puede corregir. Si el libro no aparece, se ingresa a mano.
2. **Autor/a:** se busca en Wikidata y la persona confirma cuál es (hay homónimos). Género y nacionalidad se llenan solos. La primera vez que alguien del grupo lee a un/a autor/a, esos datos quedan guardados y a la siguiente persona ya no se le preguntan.
3. **Tu lectura:** páginas de tu edición, mes, formato, cómo lo conseguiste y si lo tenías antes (obligatorio). La calificación es opcional. POC es opcional y personal; nadie lo revisa.
   - **Se deducen solos** (con opción de corregir): tipo de libro (novela, cuentos, ensayo…), ficción o no ficción, géneros según Wikidata, idioma original y si fue traducción (comparando el idioma original con el idioma en que lo leíste). Solo si no se encuentran, se hace una pregunta corta.
4. Al guardar, la página muestra la línea lista para pegar en la hoja de retos, con el formato de la regla 12: `"Título", Autor`.

## Qué cambia para quien revisa

Cada lectura se marca para revisión solo si:

- las páginas difieren más de 30 % de la referencia o pasan de 1500,
- el libro o el/la autor/a se ingresó a mano,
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
