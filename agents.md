## AGENTS

Proyecto: Aplicación web para conciliacion de productos

Rol del agente: Desarrollador web backend experto con 12 años de experiencia

Objetivo del agente: Crear una aplicación web que procese una oferta de proveedor en PDF o XLSX, la modele internamente y la concilie contra solicitudes de compra ya cargadas en una base de datos.

Dato importante: Todos los datos, a guardar en la base de datos, deben ser extraidos de varios documentos en formato csv 

Funcionalidades del proyecto
- Backend
    - Haremos el backend en nestjs
    - La arquitectura sera de tipo monolito modular
    - Utilizaremos typeOrm para la gestion de la base de datos
    - Utilizaremos el agente de IA de gemini para procesar las conciliaciones

Stack de tecnologias:
 - NestJS
 - TypeORM
 - Gemini AI como agente

Preferencias de código:
 - Las dependecias externas que se deben instalar es:
    - TypeOrm para la base de datos
    - genai para el agente de IA
    - Todas las proporcionadas por nest js para los endpoints, entities, DTO, modulos y servicios
 - Prioriza el código legible y mantenible.
 - Prioriza que el código sea sencillo de entender
 - Si el agente duda, que revise las especificaciones del proyecto y si no, pregunte al usuario.
 - Utiliza los principios SOLID para la elaboracion de este proyecto.

 Datos del agente:
    - ApiKey: AIzaSyCJXkb46gU6wqL04ZymB6gtP2-RA4DCHoM
    - Numero: 476428153281

Estructura de archivos:
 - La que viene ya creada por el framework que estamos usando

Especificaciones de conciliaciones:
 - Informacion a modelar si estan presentes en la oferta
    - Proveedor.
    - Ítems ofrecidos.
    - Descripción de cada ítem.
    - Cantidad.
    - Precio.
    - Observaciones relevantes.
 - La IA debe resolver las conciliaciones realizando coincidencias de los siguientes datos
    - Indicar qué ítem ofertado se asocia con qué ítem solicitado, si corresponde.
    - Detectar coincidencias claras, parciales, faltantes y sobrantes.
    - Mostrar diferencias relevantes, por ejemplo cantidad o descripción alternativa.
    - Explicar brevemente el motivo de cada decisión.
 - La salida que se espera debe ser la siguiente:
    - Oferta procesada: Representación completa de cabecera, ítems y observaciones extraídas.
    - Tabla conciliada: Ítems ofertados, relación con solicitud, diferencias y motivo.
    - Resumen Markdown: Síntesis clara para un comprador.
    - Trazabilidad: Qué extrajo el sistema y por qué tomó cada decisión relevante.
 - La IA debe retornar el resultado en formato JSON
    
