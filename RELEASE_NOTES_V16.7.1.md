# VIA Web v16.7.1 — Contador + LinkedIn sin alterar la arquitectura sin scroll

## Alcance

Patch conservador sobre v16.7.0. No cambia la arquitectura por pantallas, el mensaje principal, CAP VIA, las páginas del recorrido ni la lógica de los agentes.

## Cambios

- Se expone en la portada ES/EN/PT el contador agregado de visitas ya existente en la infraestructura.
- El contador mantiene consentimiento explícito de analítica y ventana local de 30 minutos antes de volver a incrementar desde el mismo navegador.
- En `file://`, localhost u hosts no habilitados se muestra solo una vista previa `—`; no se incrementa el contador público.
- Se incorpora acceso directo al perfil de LinkedIn de Juan Pablo Serra desde la portada.
- Se conserva el enlace a LinkedIn ya existente en `Empresa` y la referencia `sameAs` de Schema.org.
- Se agrega el evento opcional `linkedin_profile_opened` a la capa de analítica existente cuando hay consentimiento y backend configurado.
- Se preserva el diseño sin scroll; el rail de señales públicas queda abajo a la izquierda y el recorrido VIA abajo a la derecha.
- En móvil el rail se compacta y se ubica por encima de la navegación del recorrido para evitar solapamientos.

## Nota sobre el contador

La métrica representa **visitas agregadas**, no personas únicas verificadas. No se expone como identidad de usuarios ni requiere datos personales.
