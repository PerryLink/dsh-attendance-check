# dsh-attendance-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए पूरी तरह ऑफ़लाइन उपस्थिति और ओवरटाइम मिलान प्लगइन: पंच CSV से दैनिक घंटे, ओवरटाइम सीमा, छूटे पंच और छोटे ब्रेक का ऑडिट करता है, और मासिक सारांश तथा SHA-256 सत्यापित CSV निर्यात उत्पन्न करता है।**

![dsh-attendance-check tool result card in DeepSeek Harness Web UI](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,031** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-attendance-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-attendance-check` कॉन्फ़िगर करने योग्य दैनिक मानक घंटे (डिफ़ॉल्ट 8h), दैनिक ओवरटाइम सीमा (3h), मासिक ओवरटाइम सीमा (36h) और न्यूनतम ब्रेक अवधि (60 मिनट) के विरुद्ध स्थानीय पंच-क्लॉक CSV लेज़र (≤ 20 MB) का ऑफ़लाइन ऑडिट करता है। यह स्रोत फ़ाइलों को बदले बिना गंभीरता-क्रमबद्ध उल्लंघन सूची, प्रति-कर्मचारी मासिक सारांश और SHA-256 चेकसम के साथ मिलान CSV निर्यात उत्पन्न करता है।

> **स्थिति सूचना**: वर्तमान में `alpha` है और केवल सार्वजनिक सिंथेटिक फ़िक्स्चर पर सत्यापित है; इसमें कोई वास्तविक कर्मचारी डेटा नहीं है और यह कोई उत्पादन, पेरोल, कानूनी या ऑडिट-राय का दावा नहीं करता।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. पंजीकरण सत्यापित करें और गोल्डन क्विकस्टार्ट फ़िक्स्चर चलाएँ:

```sh
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. अपने पंच CSV के साथ एजेंट को प्रॉम्प्ट करें:

```text
Audit this 6-employee, 5-workday punch CSV using an 8h standard day, 3h daily overtime cap, and 36h monthly overtime cap, list violations, and export the reconciliation CSV.
```

![dsh-attendance-check quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए `dsh plugin --profile <profile> remove dsh-attendance-check` चलाएँ।

## मुख्य क्षमताएँ

- **दैनिक घंटे और रात्रि शिफ्ट**: `clock_out - clock_in - break_minutes` की गणना करता है, और `次日 HH:MM` या `24:00`–`29:59` के रूप में लिखी गई रात्रि शिफ्ट का समर्थन करता है।
- **दैनिक और मासिक सीमा पहचान**: 3h से अधिक दैनिक ओवरटाइम (`over_limit`, मध्यम) और 36h / 2,160 मिनट से अधिक मासिक ओवरटाइम (`over_limit`, उच्च) को चिह्नित करता है।
- **नॉन-ब्लॉकिंग विसंगति ट्रैकिंग**: छूटे पंच (`E_ATT_MISSING_PUNCH`) और छोटे ब्रेक (`E_ATT_REST_SHORT`) को गंभीरता-क्रमबद्ध संरचित समस्याओं के रूप में दर्ज करता है (छूटा पंच 30 > मासिक सीमा 25 > दैनिक सीमा 20 > छोटा ब्रेक 10)।
- **मासिक सारांश और CSV डिलीवरी**: प्रति कर्मचारी-माह अपेक्षित बनाम उपस्थित दिन और ओवरटाइम का सारांश तैयार करता है और `sha256` के साथ चीनी-हेडर CSV निर्यात करता है।

## यह कैसे काम करता है

![dsh-attendance-check workflow diagram](docs/assets/dsh-attendance-check-flow-v5-light.svg)

प्रत्येक पंच पंक्ति छह-गेट प्राथमिकता पाइपलाइन (सप्ताहांत छोड़ें → छूटा पंच → दैनिक सीमा → छोटा ब्रेक → अवकाश → ओवरटाइम → सामान्य) से गुजरती है, जो `attendance_summary` और `attendance_export` द्वारा अंतिम रिपोर्ट बनाने से पहले गंभीरता-क्रमबद्ध उल्लंघन सूची और मासिक ओवरटाइम संचायक को फीड करती है।

## कमांड, टूल और UI

| टूल | जोखिम | उद्देश्य |
|---|---|---|
| `attendance_check` | R0 केवल-पठन | दैनिक घंटे, ओवरटाइम, छूटे पंच, छोटे ब्रेक और रैंक किए गए उल्लंघनों का ऑडिट करता है |
| `attendance_summary` | R0 केवल-पठन | अपेक्षित/उपस्थित दिन, कुल ओवरटाइम, विसंगतियाँ और मासिक सीमा फ्लैग सारांशित करता है |
| `attendance_export` | R1 स्थानीय लेखन | `sha256` के साथ `$DSH_HOME/dsh-attendance-check/exports/` में दैनिक मिलान CSV निर्यात करता है |

## कॉन्फ़िगरेशन

किसी प्रोफ़ाइल-स्तरीय Cordis कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है; सभी नीति नियम प्रति टूल कॉल पास किए जाते हैं। पूर्ण पैरामीटर तालिका, CSV हेडर उपनाम और नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन पठन/लेखन दायरा**: केवल निर्दिष्ट CSV (≤ 20 MB) पढ़ता है और केवल `$DSH_HOME/dsh-attendance-check/exports/` में लिखता है। शून्य नेटवर्क कॉल, शून्य मॉडल कॉल और शून्य स्रोत संपादन।
- **दायरा सीमाएँ**: केवल सप्ताहांत पहचानता है (कोई वैधानिक अवकाश कैलेंडर नहीं); प्रति कर्मचारी प्रति दिन एक इन/आउट पंच जोड़ी का समर्थन करता है; अवकाश शेष, वेतन, कर, सामाजिक सुरक्षा की गणना नहीं करता और सीधे PDF/Excel पार्स नहीं करता।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (शून्य रनटाइम निर्भरताएँ)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## विस्तार और उन्नत उपयोग

प्रति कॉल `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes` और `include_holidays` को कस्टमाइज़ करें, और बंडल किए गए 6-कर्मचारी × 5-कार्यदिवस गोल्डन फ़िक्स्चर के विरुद्ध सत्यापन के लिए `pnpm run quickstart` चलाएँ।

## सामान्य प्रश्न

- **रात्रि शिफ्ट को कैसे फ़ॉर्मेट किया जाना चाहिए?**
  क्लॉक-आउट को `次日 01:30` या विस्तारित घंटे `25:30` के रूप में दर्ज करें; `01:30` दर्ज करने पर इसे उसी दिन क्लॉक-इन से पहले माना जाता है और `E_ATT_TIME_INVALID` उत्पन्न होता है।
- **छूटे पंच पर त्रुटि फेंकने के बजाय उसे समस्या के रूप में क्यों दर्ज किया जाता है?**
  HR डेटा में छूटे पंच सामान्य हैं; 0 घंटे के साथ `E_ATT_MISSING_PUNCH` दर्ज करने से शेष फ़ाइल का ऑडिट सुचारू रूप से पूरा हो जाता है।
- **सप्ताहांत और अवकाश को कैसे संभाला जाता है?**
  सप्ताहांत डिफ़ॉल्ट रूप से छोड़ दिए जाते हैं; सप्ताहांत में काम किए गए सभी मिनटों को ओवरटाइम के रूप में गिनने के लिए `include_holidays=true` पास करें (दैनिक सीमा के अधीन)।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

PerryLink HR और वित्त प्लगइन परिवार में `dsh-payroll-audit` और `dsh-labor-contract` के साथ जुड़ता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

- स्थानीय सत्यापन: `pnpm run check` (`lint`, `typecheck`, `test` और `gate` चलाता है)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE) देखें)

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-attendance-check)
<!-- /automd:footer -->
