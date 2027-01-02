# dsh-attendance-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 완전 로컬 근태 및 초과근무 대사 플러그인: 출퇴근 CSV에서 일일 근무시간, 초과근무 상한, 누락 타각, 휴게시간 부족을 감사하고 월간 요약과 SHA-256 검증 CSV를 내보냅니다.**

![DeepSeek Harness Web UI의 dsh-attendance-check 도구 결과 카드](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 런타임 의존성 없음

## 개요

`dsh-attendance-check`는 로컬 출퇴근 CSV 원장(≤ 20 MB)을 설정 가능한 일일 표준 근로시간(기본 8시간), 일일 연장근로 상한(3시간), 월간 연장근로 상한(36시간), 최소 휴게시간(60분) 기준으로 오프라인 감사합니다. 심각도순 위반 목록, 직원별 월간 요약, SHA-256 체크섬이 포함된 대사 CSV를 생성하며 원본 파일은 수정하지 않습니다.

> **상태 안내**: 현재 `alpha` 단계이며 공개 합성 픽스처로만 검증되었습니다. 실제 직원 데이터를 포함하지 않으며 운영, 급여, 법률 또는 감사 의견에 대한 보증을 제공하지 않습니다.

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. 등록 여부를 확인하고 골든 퀵스타트 픽스처를 실행합니다:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. 출퇴근 CSV와 함께 에이전트에 프롬프트를 입력합니다:

```text
직원 6명·근무일 5일 출퇴근 CSV를 표준 8시간, 일일 연장 상한 3시간, 월간 연장 상한 36시간 기준으로 감사하고 이상 목록과 대사표 CSV를 내보내 주세요.
```

![dsh-attendance-check 퀵스타트 출력](docs/assets/quickstart.png)

제거하려면 `dsh plugin --profile <profile> remove dsh-attendance-check`를 실행하세요.

## 핵심 기능

- **일일 근로시간 및 야간 교대**: `clock_out - clock_in - break_minutes`를 계산하며 `次日 HH:MM` 또는 `24:00`–`29:59` 형식의 익일 퇴근을 지원합니다.
- **일일 및 월간 상한 감지**: 일일 초과근무 3시간 초과(`over_limit`, 중간)와 월간 초과근무 36시간 / 2,160분 초과(`over_limit`, 높음)를 표시합니다.
- **비차단 이상 추적**: 누락 타각(`E_ATT_MISSING_PUNCH`)과 휴게 부족(`E_ATT_REST_SHORT`)을 심각도순(누락 타각 30 > 월 상한 25 > 일 상한 20 > 휴게 부족 10)으로 기록합니다.
- **월간 집계 및 CSV 내보내기**: 직원-월별 예정/출근 일수와 초과근무를 집계하고 `sha256` 포함 중국어 헤더 CSV를 내보냅니다.

## 동작 방식

![dsh-attendance-check 워크플로 다이어그램](docs/assets/dsh-attendance-check-flow-v5-light.svg)

각 타각 행은 6단계 우선순위 파이프라인(주말 건너뛰기 → 누락 타각 → 일 상한 → 휴게 부족 → 휴일 → 연장 → 정상)을 거쳐 심각도순 위반 목록과 월간 연장 누계기에 반영된 뒤 `attendance_summary`와 `attendance_export`로 최종 보고서를 생성합니다.

## 명령, 도구 및 UI

| 도구 | 위험 등급 | 용도 |
|---|---|---|
| `attendance_check` | R0 읽기 전용 | 일일 근무시간, 연장근로, 누락 타각, 휴게 부족 및 순위화된 위반 감사 |
| `attendance_summary` | R0 읽기 전용 | 예정/출근 일수, 연장근로 합계, 이상 건수, 월 상한 플래그 집계 |
| `attendance_export` | R1 로컬 쓰기 | `$DSH_HOME/dsh-attendance-check/exports/`에 `sha256` 포함 일별 대사 CSV 내보내기 |

## 설정

프로필 수준의 Cordis 설정 키는 필요 없으며 모든 정책 규칙은 도구 호출 시 전달합니다. 전체 매개변수 표, CSV 헤더 별칭 및 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기/쓰기 범위**: 지정한 CSV(≤ 20 MB)만 읽고 `$DSH_HOME/dsh-attendance-check/exports/`에만 씁니다. 네트워크 호출, 모델 호출, 원본 수정이 전혀 없습니다.
- **범위 제한**: 주말만 식별합니다(법정 공휴일 캘린더 미포함). 직원당 하루 1쌍의 출퇴근 타각만 지원하며 휴가 잔여일수, 급여, 세금, 사회보험 계산이나 PDF/Excel 직접 파싱은 지원하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (런타임 의존성 없음)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## 확장 및 고급 사용법

호출마다 `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes`, `include_holidays`를 조정할 수 있으며, `pnpm run quickstart`로 내장된 직원 6명 × 근무일 5일 골든 픽스처를 검증할 수 있습니다.

## FAQ

- **야간 교대 퇴근 시간은 어떻게 입력하나요?**
  `次日 01:30` 또는 확장 시간 `25:30`으로 입력하세요. `01:30`으로 입력하면 출근보다 이른 당일 시각으로 간주되어 `E_ATT_TIME_INVALID` 오류가 발생합니다.
- **누락 타각을 오류로 중단하지 않고 이상 항목으로 기록하는 이유는 무엇인가요?**
  인사 근태 데이터에서는 누락 타각이 흔하므로 0시간의 `E_ATT_MISSING_PUNCH`로 기록해 나머지 파일 감사가 중단 없이 끝나도록 합니다.
- **주말과 휴일은 어떻게 처리되나요?**
  기본적으로 주말은 건너뜁니다. `include_holidays=true`를 전달하면 주말 근무 시간이 모두 연장근로로 집계됩니다(일일 상한 적용).

## 생태계 및 상호운용성

PerryLink 인사·재무 플러그인 제품군의 `dsh-payroll-audit`, `dsh-labor-contract`와 연계됩니다. 전체 카탈로그는 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

- 로컬 검증: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate` 실행)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE) 참조)

© PerryLink · Apache-2.0
