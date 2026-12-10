# COE CRONOS · OMEGA (prototipo)

Prototipo del cronómetro de visitas UCAM-COE con **mapa corporal** de sensores y parches.
App web instalable (PWA): https://notoriousmrt.github.io/COE_Multicrono_OMEGA/

- Es independiente de COE_Multicrono: aunque comparten dominio, guarda sus datos y su caché aparte
  (`coecronos-omega-*`, `omega-*`), así que abrir una no borra ni pisa nada de la otra.
- Sensores (SR, lactato) y parches (gravimetría, IC) se colocan en zonas anatómicas de dos siluetas
  (delante / detrás). Sensor 1 = lado izquierdo del sujeto, sensor 2 = lado derecho.
- El Excel mantiene las hojas y columnas que lee COE_Multigráfica; añade filas «Anatomical location»
  (Sweat Rate, Sweat Lactate), columna «Location» (Gravimetry Patches) y, al final del libro, las hojas
  «IC Patches» y «Body Map».
- Siluetas y logotipo: dibujo vectorial propio.

Para publicar una versión: subir `APP_VERSION` en `index.html` y `VERSION` en `sw.js` (mismo valor).
