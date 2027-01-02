# dsh-attendance-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de conciliação de ponto e horas extras para DeepSeek Harness: audita horas diárias, limites de horas extras, marcações ausentes e intervalos curtos a partir de um CSV de ponto, gerando resumos mensais e exportações CSV verificadas com SHA-256.**

![dsh-attendance-check tool result card in DeepSeek Harness Web UI](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,031** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-attendance-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-attendance-check` audita registros locais CSV de ponto (≤ 20 MB) offline conforme jornada diária padrão configurável (8 h padrão), limite diário de horas extras (3 h), limite mensal de horas extras (36 h) e intervalo mínimo (60 min). Produz listas de violações por gravidade, resumos mensais por colaborador e CSVs de conciliação com checksums SHA-256 sem alterar os arquivos originais.

> **Aviso de status**: Atualmente `alpha` e verificado apenas em conjuntos sintéticos públicos; não contém dados reais de funcionários e não faz afirmações de produção, folha de pagamento, jurídicas ou de auditoria.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. Verifique o registro e execute a amostra padrão de início rápido:

```sh
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. Solicite ao agente com seu CSV de ponto:

```text
Audit this 6-employee, 5-workday punch CSV using an 8h standard day, 3h daily overtime cap, and 36h monthly overtime cap, list violations, and export the reconciliation CSV.
```

![dsh-attendance-check quickstart output](docs/assets/quickstart.png)

Para desinstalar, execute `dsh plugin --profile <profile> remove dsh-attendance-check`.

## Recursos principais

- **Horas diárias e turnos noturnos**: Calcula `clock_out - clock_in - break_minutes`, suportando turnos que viram a meia-noite escritos como `次日 HH:MM` ou `24:00`–`29:59`.
- **Detecção de limites diários e mensais**: Sinaliza horas extras diárias acima de 3 h (`over_limit`, média) e mensais acima de 36 h / 2.160 min (`over_limit`, alta).
- **Rastreamento de anomalias não bloqueantes**: Registra marcações ausentes (`E_ATT_MISSING_PUNCH`) e intervalos curtos (`E_ATT_REST_SHORT`) como ocorrências estruturadas ordenadas por gravidade (marcação ausente 30 > limite mensal 25 > limite diário 20 > intervalo curto 10).
- **Resumos mensais e exportação CSV**: Consolida dias esperados vs. trabalhados e horas extras por funcionário-mês, exportando CSV com cabeçalhos em chinês e `sha256`.

## Como funciona

![dsh-attendance-check workflow diagram](docs/assets/dsh-attendance-check-flow-v5-light.svg)

Cada linha de ponto passa por um pipeline de seis portas por prioridade (ignorar fim de semana → marcação ausente → limite diário → intervalo curto → feriado → horas extras → normal), alimentando a lista de violações ordenada por gravidade e o acumulador mensal antes de `attendance_summary` e `attendance_export` gerarem os relatórios finais.

## Comandos, ferramentas e interface

| Ferramenta | Risco | Finalidade |
|---|---|---|
| `attendance_check` | R0 somente leitura | Audita horas diárias, horas extras, marcações ausentes, intervalos curtos e violações ordenadas |
| `attendance_summary` | R0 somente leitura | Consolida dias esperados/trabalhados, totais de horas extras, anomalias e alertas de teto mensal |
| `attendance_export` | R1 escrita local | Exporta CSV diário de conciliação em `$DSH_HOME/dsh-attendance-check/exports/` com `sha256` |

## Configuração

Nenhuma chave de configuração do Cordis em nível de perfil é necessária; todas as regras de política são passadas em cada chamada da ferramenta. Veja [docs/configuration.md](docs/configuration.md) para a tabela completa de parâmetros, aliases de cabeçalhos CSV e regras.

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## Limites de segurança, permissões e limitações conhecidas

- **Escopo local offline**: Lê apenas o CSV especificado (≤ 20 MB) e grava apenas em `$DSH_HOME/dsh-attendance-check/exports/`. Zero chamadas de rede, zero chamadas a modelos e zero edições na origem.
- **Limites de escopo**: Identifica apenas fins de semana (sem calendário oficial de feriados); suporta um par entrada/saída por colaborador por dia; não calcula férias, salários, impostos, previdência nem lê PDF/Excel diretamente.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (zero dependências de runtime)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensões e uso avançado

Personalize `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes` e `include_holidays` por chamada, e execute `pnpm run quickstart` para validar contra a amostra padrão de 6 colaboradores × 5 dias úteis.

## Perguntas frequentes

- **Como formatar turnos que viram a noite?**
  Informe a saída como `次日 01:30` ou horas estendidas `25:30`; informar `01:30` é tratado como anterior à entrada no mesmo dia e dispara `E_ATT_TIME_INVALID`.
- **Por que uma marcação ausente é registrada como ocorrência em vez de lançar erro?**
  Marcações ausentes são comuns em dados de RH; registrar `E_ATT_MISSING_PUNCH` com 0 horas permite concluir a auditoria do restante do arquivo normalmente.
- **Como fins de semana e feriados são tratados?**
  Fins de semana são ignorados por padrão; passe `include_holidays=true` para contabilizar todos os minutos trabalhados no fim de semana como hora extra (sujeito ao limite diário).

## Ecossistema e interoperabilidade

Integra-se com `dsh-payroll-audit` e `dsh-labor-contract` na família de plugins de RH e finanças da PerryLink. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

- Verificação local: `pnpm run check` (executa `lint`, `typecheck`, `test` e `gate`)
- Licença: Apache-2.0 (veja [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-attendance-check)
<!-- /automd:footer -->
