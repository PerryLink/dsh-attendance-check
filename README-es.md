# dsh-attendance-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Complemento local de conciliación de asistencia y horas extra para DeepSeek Harness: audita horas diarias, límites de horas extra, marcaciones faltantes y descansos cortos desde un CSV de fichajes, y genera resúmenes mensuales y exportaciones CSV verificadas con SHA-256.**

![dsh-attendance-check tool result card in DeepSeek Harness Web UI](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,031** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-attendance-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-attendance-check` audita registros locales CSV de control de asistencia (≤ 20 MB) sin conexión frente a una jornada estándar configurable (8 h por defecto), límite diario de horas extra (3 h), límite mensual de horas extra (36 h) y descanso mínimo (60 min). Genera listas de infracciones ordenadas por gravedad, resúmenes mensuales por empleado y exportaciones CSV con sumas de verificación SHA-256 sin alterar los archivos originales.

> **Aviso de estado**: Actualmente en estado `alpha` y verificado solo con datos sintéticos públicos; no contiene datos reales de empleados ni ofrece garantías de producción, nómina, asesoría legal ni opinión de auditoría.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. Verifica el registro y ejecuta el caso de prueba dorado de inicio rápido:

```sh
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. Pide al agente que audite tu CSV de fichajes:

```text
Audit this 6-employee, 5-workday punch CSV using an 8h standard day, 3h daily overtime cap, and 36h monthly overtime cap, list violations, and export the reconciliation CSV.
```

![dsh-attendance-check quickstart output](docs/assets/quickstart.png)

Para desinstalarlo, ejecuta `dsh plugin --profile <profile> remove dsh-attendance-check`.

## Capacidades principales

- **Horas diarias y turnos nocturnos**: Calcula `clock_out - clock_in - break_minutes`, admitiendo turnos nocturnos escritos como `次日 HH:MM` o `24:00`–`29:59`.
- **Detección de límites diarios y mensuales**: Marca horas extra diarias por encima de 3 h (`over_limit`, media) y mensuales por encima de 36 h / 2,160 min (`over_limit`, alta).
- **Seguimiento de anomalías no bloqueantes**: Registra marcaciones faltantes (`E_ATT_MISSING_PUNCH`) y descansos cortos (`E_ATT_REST_SHORT`) como incidencias estructuradas ordenadas por gravedad (marcación faltante 30 > límite mensual 25 > límite diario 20 > descanso corto 10).
- **Resúmenes mensuales y exportación CSV**: Consolida días esperados frente a asistidos y horas extra por empleado-mes, y exporta un CSV con encabezados en chino y `sha256`.

## Cómo funciona

![dsh-attendance-check workflow diagram](docs/assets/dsh-attendance-check-flow-v5-light.svg)

Cada fila de fichaje pasa por una canalización de seis puertas por prioridad (omisión de fin de semana → marcación faltante → límite diario → descanso corto → festivo → horas extra → normal), alimentando una lista de infracciones ordenada por gravedad y un acumulador mensual antes de que `attendance_summary` y `attendance_export` generen los informes finales.

## Comandos, herramientas e interfaz

| Herramienta | Riesgo | Propósito |
|---|---|---|
| `attendance_check` | R0 solo lectura | Audita horas diarias, horas extra, marcaciones faltantes, descansos cortos e infracciones ordenadas |
| `attendance_summary` | R0 solo lectura | Consolida días esperados/asistidos, totales de horas extra, anomalías e indicadores de límite mensual |
| `attendance_export` | R1 escritura local | Exporta CSV diario de conciliación en `$DSH_HOME/dsh-attendance-check/exports/` con `sha256` |

## Configuración

No se requieren claves de configuración de Cordis a nivel de perfil; todas las reglas de política se pasan en cada llamada de herramienta. Consulta [docs/configuration.md](docs/configuration.md) para ver la tabla completa de parámetros, alias de encabezados CSV y reglas.

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Alcance local sin conexión**: Lee solo el CSV especificado (≤ 20 MB) y escribe únicamente en `$DSH_HOME/dsh-attendance-check/exports/`. Cero llamadas de red, cero llamadas a modelos y cero ediciones de origen.
- **Límites de alcance**: Identifica únicamente fines de semana (sin calendario de festivos legales); admite un par entrada/salida por empleado y día; no calcula saldos de vacaciones, salarios, impuestos, seguridad social ni analiza PDF/Excel directamente.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (cero dependencias de ejecución)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensiones y uso avanzado

Personaliza `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes` e `include_holidays` por llamada, y ejecuta `pnpm run quickstart` para validar contra el caso dorado incluido de 6 empleados × 5 días laborables.

## Preguntas frecuentes

- **¿Cómo deben formatearse los turnos nocturnos?**
  Ingresa la salida como `次日 01:30` o en formato extendido `25:30`; ingresar `01:30` se trata como del mismo día anterior a la entrada y genera `E_ATT_TIME_INVALID`.
- **¿Por qué una marcación faltante se registra como incidencia en lugar de lanzar un error?**
  Las marcaciones faltantes son habituales en datos de RR. HH.; registrar `E_ATT_MISSING_PUNCH` con 0 horas permite terminar la auditoría del resto del archivo limpiamente.
- **¿Cómo se tratan los fines de semana y festivos?**
  Los fines de semana se omiten de forma predeterminada; pasa `include_holidays=true` para contar todos los minutos trabajados en fin de semana como horas extra (sujeto al límite diario).

## Ecosistema e interoperabilidad

Se combina con `dsh-payroll-audit` y `dsh-labor-contract` en la familia de complementos de RR. HH. y finanzas de PerryLink. Consulta el catálogo completo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

- Verificación local: `pnpm run check` (ejecuta `lint`, `typecheck`, `test` y `gate`)
- Licencia: Apache-2.0 (consulta [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-attendance-check)
<!-- /automd:footer -->
