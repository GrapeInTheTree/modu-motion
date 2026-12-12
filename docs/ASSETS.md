# 에셋

| 파일 | 무엇 | 출처 · 라이선스 | 비고 |
|---|---|---|---|
| `public/fonts/Pretendard-*.woff2` | 본문 서체 5종 | [Pretendard](https://github.com/orioncactus/pretendard), SIL OFL 1.1 | |
| `public/apps/pickle.png`, `muse.png` | 피클 · 뮤즈 앱 아이콘 | 각 서비스의 상표 | 과정에서 다루는 서비스를 설명하는 용도 |
| `public/apps/hometax.png`, `naver.png`, `kakao.png`, `gcal.png` | 홈택스 · 네이버 부동산 · 카카오톡 · Google 캘린더 | 각 회사의 상표 | 같은 용도. 로고를 바꾸거나 늘리지 않아요 |
| `public/people/instructor-face.png` | 강사 얼굴 (커서 태그) | 광고에 나오는 강사 본인 | 이 광고 용도로만 |
| `voices/warm-ko/reference.wav` | 내레이터 목소리 기준 | Qwen3-TTS VoiceDesign으로 텍스트에서 설계한 합성 음성 | 실존 인물 복제 아님. 설계 프롬프트는 `voice.json` |
| `public/videos/*/vo/*.wav` | 줄별 내레이션 | 위 목소리로 생성 | |
| `public/videos/*/soundtrack.wav` | 완성 믹스 | 음악 + 합성 효과음 + 내레이션 | 영상에 들어간 최종 결과물 |
| 배경음악 (레포에 없음) | *Raising Me Higher* | [Mixkit Stock Music Free License](https://mixkit.co/license/) | 웹·SNS 광고 가능, 저작자 표시 불필요. TV·라디오와 Content ID 등록은 불가. 파일 재배포가 금지라 `npm run music`이 원본에서 받아요 |

## 새 에셋을 넣을 때

1. 광고에 쓸 수 있는 라이선스인지 먼저 확인해요. 재배포가 안 되는 파일은 레포에 넣지 말고, `music.json`처럼 받는 주소와 md5만 적어요.
2. 실제 사람의 얼굴이나 목소리는 본인 동의가 있을 때만 써요.
3. 이 표에 한 줄 추가해요.
