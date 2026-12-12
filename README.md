<div align="center">

# modu-motion

**코드로 찍는 모두의AI스쿨 광고 스튜디오**

대본 한 장에서 목소리, 타이밍, 모션, 사운드까지. 영상을 손으로 편집하지 않고 코드로 만듭니다.

[Remotion](https://www.remotion.dev) · React · TypeScript · Python (Qwen3-TTS · Whisper)

<br>

<img src="docs/media/realtor-ai-assistants-thumb.png" width="300" alt="공인중개사반 — AI 비서 둘을 직원처럼">

</div>

<br>

<img src="docs/media/realtor-ai-assistants-strip.png" alt="공인중개사반 광고 주요 장면">

## 영상

| id | 제목 | 규격 | 길이 |
|---|---|---|---|
| `realtor-ai-assistants` | 공인중개사반 — AI 비서 둘을 직원처럼 | 1080×1920 · 30fps | 61초 |

## 바로 시작하기

```bash
npm install
npm run studio                              # 브라우저에서 미리보기 + 프레임 단위 탐색
npm run render -- realtor-ai-assistants     # → out/realtor-ai-assistants.mp4
npm run still  -- realtor-ai-assistants     # → out/realtor-ai-assistants-thumb.png (썸네일)
```

렌더에 필요한 파일은 모두 레포에 들어 있어요. 목소리와 사운드를 **다시 만들 때만** 아래 파이썬 환경이 필요해요.

```bash
python3 -m venv .venv
.venv/bin/pip install -r pipeline/requirements.txt          # 타임라인 · 사운드트랙
.venv/bin/pip install -r pipeline/requirements-voice.txt    # 목소리 생성 (Qwen3-TTS, Whisper — 처음 한 번 모델을 받아요)
```

## 영상 하나가 만들어지는 과정

화면은 목소리를 따라갑니다. 대본을 고치면 목소리를 다시 뽑고, 타임라인이 그 길이에 맞춰 장면을 다시 배치하고, 사운드가 같은 프레임 위에 다시 깔려요.

```
script.json ─▶ voice takes ─▶ voice pick ─▶ voice tighten ─▶ voice measure
                                                                   │
                                                                   ▼
                                                             timeline.json
                                                               │       │
                                                               ▼       ▼
                        out/<id>.mp4 ◀─ render ◀─ Remotion scenes   soundtrack.wav
                                                        ▲              │
                                                        └──────────────┘
```

| 단계 | 명령 | 결과물 |
|---|---|---|
| 목소리 테이크 | `npm run voice -- takes <id>` | `.work/<id>/takes/` |
| 최고 테이크 고르기 | `npm run voice -- pick <id>` | Whisper 글자 오류율로 자동 선택 |
| 다듬기 | `npm run voice -- tighten <id>` | `public/videos/<id>/vo/*.wav` |
| 단어 시각 재기 | `npm run voice -- measure <id>` | `production/vo.json` |
| 타임라인 | `npm run timeline -- <id>` | `timeline.json` (화면의 모든 큐) |
| 음악 받기 | `npm run music -- <id>` | 라이선스 확인된 원본, md5 검증 |
| 사운드트랙 | `npm run soundtrack -- <id>` | `public/videos/<id>/soundtrack.wav` (-14 LUFS) |

## 새 영상 만들기

```bash
npm run new -- tax-season-teaser "종합소득세 시즌 티저"
```

`src/videos/tax-season-teaser/`가 생기고 스튜디오에 바로 나타나요. 흰 무대, 사원증 두 장, 도장, CTA가 들어간 시작 화면이에요. 그다음은 [docs/WORKFLOW.md](docs/WORKFLOW.md)를 따라가면 돼요.

## 구조

```
src/
  core/            모든 영상이 함께 쓰는 기반
    motion.ts        이징 곡선 · 스프링 · ramp/track — 움직임은 전부 여기서 가져다 씀
    brand.ts         색 · 서체 (피클 초록, 뮤즈 파랑, 도장 빨강, Pretendard)
    fonts.ts         Pretendard 5종 로딩
  components/      재사용 부품
    IDCard  Stamp  KineticHeadline  RollLabel  Glow  AppIcon  Soundtrack
    phone/           아이폰 프레임 + 피클 · 뮤즈 · 잠금화면 앱 화면
  videos/
    index.ts         영상 등록부 — 여기 추가하면 스튜디오와 렌더에 자동 등장
    realtor-ai-assistants/
      Video.tsx        장면 순서와 배경 조명
      scenes/          Opening → Introductions → PhoneDay → Twist → EndCard
      timeline.json    생성됨: 목소리에 맞춘 모든 큐 프레임
      act.json         휴대폰 장면의 원래 안무 시계 (choreography.ts가 늘이고 줄임)
      Thumbnail.tsx    피드용 썸네일
      production/      대본 · 음악 정보 · 타임라인 규칙 · 사운드 레시피
pipeline/          파이썬: 목소리 → 타임라인 → 사운드트랙 (python -m pipeline -h)
voices/warm-ko/    내레이터 목소리 (텍스트로 설계한 합성 음성)
public/            렌더가 읽는 파일: 폰트 · 앱 아이콘 · 영상별 목소리와 사운드트랙
templates/video/   npm run new 가 복사하는 새 영상 뼈대
docs/              작업 순서 · 모션 원칙 · 에셋 라이선스
```

## 원칙

- **화면은 프레임의 순수 함수.** `Math.random`, `Date.now` 없이 같은 프레임은 언제나 같은 그림이에요. 그래서 병렬 렌더가 흔들리지 않아요.
- **곡선은 한 곳에서.** 모든 움직임은 `core/motion.ts`의 곡선(`EASE`, `EASE_OUT`, `GLIDE`, `SPRING.soft` …)만 씁니다.
- **타이밍은 손으로 박지 않아요.** 큐 프레임은 목소리에서 계산되고(`timeline.json`), 효과음도 같은 숫자를 씁니다.
- **흰 무대, 브랜드 두 색.** 사진 배경 대신 흰 바탕 위에 피클 초록과 뮤즈 파랑.
- **소리도 악보처럼.** 효과음은 음악 키(D장조)에 맞춰 합성하고, 목소리가 나올 때 음악이 7dB 내려가요.

자세한 내용은 [docs/MOTION.md](docs/MOTION.md)에 있어요.

## 에셋과 라이선스

| 에셋 | 출처 · 조건 |
|---|---|
| Pretendard | SIL Open Font License 1.1 |
| 배경음악 *Raising Me Higher* | [Mixkit](https://mixkit.co/free-stock-music/discover/raising-me-higher/) 무료 라이선스. 웹·SNS 광고 가능, TV·라디오 불가, Content ID 등록 불가. **파일은 레포에 넣지 않고** `npm run music`이 받아요. |
| 내레이션 목소리 | Qwen3-TTS VoiceDesign으로 텍스트 설명에서 만든 합성 음성. 실제 사람의 목소리를 복제하지 않았어요. |
| 효과음 | `pipeline/audio.py`에서 코드로 합성 |
| 앱 아이콘 (홈택스 · 네이버 부동산 · 카카오톡 · Google 캘린더 · 피클 · 뮤즈) | 각 회사의 상표예요. 서비스를 설명하는 용도로만 써요. |
| 강사 사진 | 광고에 나오는 강사 본인 사진이에요. 이 광고 용도로만 쓰세요. |

자세한 표는 [docs/ASSETS.md](docs/ASSETS.md)에 있어요. 코드에는 아직 오픈소스 라이선스를 붙이지 않았어요.
