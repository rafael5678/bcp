# Monitor de Procesos y CPU por Núcleo en Ubuntu

## Descripción

Esta aplicación CLI desarrollada en Node.js permite monitorear en tiempo real los procesos activos del sistema y el uso del CPU por núcleo en Ubuntu/Linux. Incluye generación de carga para observar el comportamiento del sistema, gráficos en terminal y colores para una mejor visualización.

## Funcionalidades

- Listado de procesos activos (PID, nombre, uso de CPU y memoria)
- Monitoreo de CPU por núcleo (porcentaje de uso y promedio total)
- Gráficos de barras en terminal
- Colores con chalk
- Generación de carga en el CPU usando `stress`
- Monitoreo en tiempo real del proceso que genera carga
- Actualización automática cada 2 segundos

## Requisitos

- Node.js
- Ubuntu/Linux
- Paquete `stress` instalado

## Instalación

1. Instala el paquete `stress`:
   ```bash
   sudo apt install stress
   ```

2. Instala las dependencias de Node.js:
   ```bash
   npm install chalk pidusage cli-chart
   ```

## Ejecución

1. Ejecuta la aplicación:
   ```bash
   node monitor.js
   ```

2. Durante la ejecución:
   - Presiona la tecla `s` para generar carga en el CPU.
   - Presiona `Ctrl+C` para salir.

## Ejemplo de salida

```
CPU CORES
Core 1: 45.2%
Core 2: 70.1%
Core 3: 30.5%
Core 4: 60.0%
[Gráfico de barras]

PROCESOS ACTIVOS
PID     NOMBRE        CPU%    MEM%
5512    stress        85.0    0.5
2341    node          12.4    3.1
1203    chrome        15.2    8.4
...

Monitoreo stress (PID: 5512)
CPU: 85.0% | Mem: 10.2 MB
```

## Explicación

- Usa el comando `ps` para obtener los procesos activos.
- Utiliza la librería `os` para obtener el uso de CPU por núcleo.
- Muestra gráficos de barras con `cli-chart` y colores con `chalk`.
- Permite generar carga en el CPU con `stress` y monitorea el proceso en tiempo real usando `pidusage`.
- Actualiza la información cada 2 segundos.

## Autor

Desarrollado por un experto en sistemas operativos y Node.js.
