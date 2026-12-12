# 작업 순서

영상 하나를 처음부터 끝까지 만드는 순서예요. 예시는 `tax-season-teaser`라는 새 영상이에요.

## 0. 뼈대 만들기

```bash
npm run new -- tax-season-teaser "종합소득세 시즌 티저"
npm run studio
```

`src/videos/tax-season-teaser/`가 생기고 `src/videos/index.ts`에 등록돼요. 스튜디오에서 바로 재생돼요. 목소리가 아직 없어서 소리는 나지 않아요.

## 1. 대본 쓰기 — `production/script.json`

```json
{
  "voice": "warm-ko",
  "tempo": 1.04,
  "lines": {
    "hook": { "text": "에이아이 비서 둘을, 직원처럼 쓰세요.", "key": "직원" },
    "v4":   { "text": "뮤즈는, 메일이랑 일정을 챙겨요.", "cues": ["매일", "일정"] }
  }
}
```

- **text**는 읽히는 그대로 써요. "AI"는 `에이아이`, 숫자는 읽는 방식대로 적어요. 쉼표는 실제로 쉬는 자리예요.
- **key**는 그 줄에서 화면이 맞춰 들어갈 단어 하나예요. 타임라인이 이 단어가 들리는 프레임을 받아요.
- **cues**는 카드 여러 장이 차례로 튀어나올 때처럼 단어 여러 개에 맞출 때 써요.
- key와 cues는 **Whisper가 알아듣는 표기**로 적어요. 이 목소리의 "메일"은 Whisper가 "매일"로 들어서 `"매일"`로 적었어요. `voice measure` 출력의 받아쓰기 줄을 보고 맞추면 돼요.

## 2. 목소리

```bash
npm run voice -- takes   tax-season-teaser          # 줄마다 4개 테이크 (Qwen3-TTS, 로컬에서 실행)
npm run voice -- pick    tax-season-teaser          # Whisper로 받아쓰기 → 글자 오류율이 가장 낮은 테이크
npm run voice -- tighten tax-season-teaser          # 0.17초보다 긴 쉼을 줄이고 1.04배속 (음높이는 그대로)
npm run voice -- measure tax-season-teaser          # 길이 · key · cues 시각 → production/vo.json
```

- 한 줄만 다시 뽑으려면 `npm run voice -- takes tax-season-teaser hook`처럼 줄 id를 붙여요.
- pick은 ① 오류율 8% 이하 ② 0.7초 넘는 공백 없음 ③ 오류율 ④ 짧은 순서로 골라요. 귀로 듣고 다른 테이크가 낫다면 `--force hook=2`처럼 지정해요.
- 목소리 파일은 `public/videos/<id>/vo/`에 남아요. 커밋해 두면 다음 사람은 모델 없이도 사운드를 다시 섞을 수 있어요.

새 내레이터가 필요하면 텍스트로 목소리를 설계해요.

```bash
npm run voice -- design bright-ko --prompt "A Korean woman in her late twenties with a clear, bright voice …"
```

`voices/bright-ko/candidates/`의 후보를 들어 보고 마음에 드는 파일을 `voices/bright-ko/reference.wav`로 옮겨요. `voices/warm-ko/voice.json`을 참고해 `voice.json`을 쓰고, script.json의 `"voice"`를 바꿔요.

## 3. 타임라인 — `production/timeline.py`

```bash
npm run timeline -- tax-season-teaser
```

`build(vo, F)`가 목소리 길이로 모든 장면 시작과 큐 프레임을 계산해 `timeline.json`에 써요. 장면 코드는 `T.cards`, `T.stamp`처럼 이 값만 읽어요. **프레임 숫자를 TSX에 직접 쓰지 마세요.** 대본이 바뀌면 숫자가 전부 어긋나요.

규칙은 단순하게 유지해요. 예를 들어 "카드는 key 단어에 떨어진다", "다음 장면은 앞 줄이 끝나고 8프레임 뒤", "자막은 최소 이만큼 화면에 머문다" 같은 식이에요. 미리 짠 안무를 목소리 길이에 맞춰 늘리고 줄여야 하면 `act.json` + `choreography.ts` 패턴을 써요(`realtor-ai-assistants` 참고).

## 4. 장면 만들기 — `src/videos/<id>/`

- 장면 하나에 파일 하나: `scenes/Opening.tsx`, `scenes/EndCard.tsx` …
- `Video.tsx`는 순서와 배경만 맡아요. `{f >= T.s2 && f < T.s4 ? <Introductions f={f} /> : null}`
- 다른 영상에서도 쓸 만한 부품은 `src/components/`로 올려요.
- 움직임 규칙은 [MOTION.md](MOTION.md)에 있어요.

## 5. 사운드트랙 — `production/soundtrack.py`

```bash
npm run music      -- tax-season-teaser   # music.json의 곡을 받아 md5 확인
npm run soundtrack -- tax-season-teaser   # → public/videos/<id>/soundtrack.wav
```

`build()`가 음악, 효과음, 목소리를 같은 프레임 위에 놓고 마스터링해요(-14 LUFS, -1.5 dBTP). 효과음은 `pipeline/audio.py`의 `Synth`(marimba, ding, tick, thud, kick, sweep)를 써요. 음은 곡의 키에 맞춰요. 지금 곡은 D장조라 86=D, 90=F#, 93=A 같은 음이 잘 어울려요.

다른 곡을 쓰려면 `music.json`을 바꿔요. 광고에 쓸 수 있는 라이선스인지 먼저 확인하고, `beat_s`에는 곡에서 박이 떨어지는 시각을, `beat_on`에는 그 박을 맞출 큐 이름을 적어요.

## 6. 렌더와 확인

```bash
npm run check                             # 타입 + 빠진 에셋 확인
npm run render -- tax-season-teaser       # out/tax-season-teaser.mp4
npm run still  -- tax-season-teaser       # 썸네일이 있다면 out/<id>-thumb.png
```

넘기기 전에 직접 봐요. 렌더한 프레임을 눈으로 확인하고, 소리를 끝까지 들어요. 화면 위 모든 문장이 대본에 있는 말인지, 광고 문구가 사실인지도 확인해요.
