# Billy Alarcón · CV online

CV interactivo de **Billy Donnie Alarcón Munizaga**, Ingeniero en Conectividad y Redes · Ciberseguridad.

https://luiscruzga.github.io/billy-alarcon/

## Cómo editar

Todo el contenido (ES y EN) está en [`data/cv.json`](data/cv.json): lo usan la web, el PDF y el Word.
Después de editarlo, ejecuta `scripts/build.sh` (macOS, Chrome y `pip install python-docx`) para regenerar PDF, Word e imágenes.
El Word queda solo en local.

Para usar una foto real, guárdala en `assets/img/` y cambia `meta.photo` y `meta.photoPrint`, más las dos referencias a `badge.svg` en `index.html`.

## Extras

- Buscador `⌘K` / `Ctrl+K`, terminal con la tecla `` ` ``, ES / EN, tema oscuro y claro
- Cambio de tema con onda hexagonal y títulos que se descifran (`assets/js/theme.js`)
- Fondo de topología de red que reacciona al mouse y a los clics
- Mini CTF con tres flags (comando `ctf` en la terminal)
- Código Konami `↑↑↓↓←→←→BA`: Modo Red Team (en móvil, tocar la credencial 7 veces). Es solo una animación

HTML, CSS y JavaScript sin dependencias ni build.
