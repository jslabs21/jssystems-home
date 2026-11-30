# 제이에스시스템즈 회사 소개 홈페이지 (jssystems.kr)

회사 소개 1페이지. 빌드 도구 없이 HTML·CSS(+아주 작은 JS)만 쓰고, GitHub Pages로 연다.

- 담당: guide 세션(2026-11-30 사용자 지시 "홈페이지는 guide에 맡겨") — 개발건 10
- 저장소: `jslabs21/jssystems-home`(공개) · 게시: `main` 브랜치의 **`/docs` 폴더** · 도메인: jssystems.kr (+ www)
- 이 폴더는 다섯 칸(master·dash·guide·host·clean) 모두 모든 권한(2026-11-30 사용자 지시)

## 폴더

```
docs/                 ← 사이트에 올라가는 것은 이 폴더뿐 (GitHub Pages 게시 폴더)
  index.html          문구(회사 소개·사업 분야·문의) — 대표 영역은 11-30 사용자 지시로 뺌
  styles.css          색(:root)·화면 배치, [로고] 부분
  main.js             머리글 밑줄·이메일 주소 복사(작은 JS)
  404.html            없는 주소 안내
  CNAME               jssystems.kr
  .nojekyll           Jekyll 처리 끄기
  robots.txt · sitemap.xml · favicon.ico
  assets/img/         그림(SVG, 직접 그림)
  assets/icon/        임시 아이콘(PNG)
  assets/og-image.png 공유 미리보기 이미지(1200×630)
serve.js              로컬 미리보기 서버(의존성 없음)
tools/                이미지 만들기·화면 캡처 도구(사이트에 안 올라감)
```

## 로컬 미리보기

```bash
node serve.js          # http://localhost:3131  (이 PC만)
node serve.js --lan    # 같은 와이파이 휴대폰에서 http://<PC IP>:3131
```

`node_modules`가 없다(설치할 것 없음). Node 18 이상이면 된다.

## 고치는 곳

| 고칠 것 | 위치 |
|---|---|
| 문구 | `docs/index.html` |
| 색 | `docs/styles.css` 맨 위 `:root` |
| 로고(지금은 임시 글자) | 로고 파일을 `docs/assets/logo/`에 넣고 `docs/styles.css`의 **[로고]** 주석을 푼다 — HTML은 안 고쳐도 된다 |
| 그림 | `docs/assets/img/*.svg` (같은 이름으로 바꾸면 끝) |
| 공유 미리보기 이미지·아이콘 | `tools/og.html`·`tools/icon.html`을 고친 뒤 `node tools/render-images.mjs` (Edge나 Chrome 필요) |

화면 캡처 확인: `node tools/shot.mjs http://localhost:3131 shot.png 375 812 --full --mobile`

## 그림·아이콘 출처

모두 이 저장소에서 직접 그린 것(SVG)과 그것으로 만든 PNG다 — 외부 그림·아이콘·웹폰트 없음, 출처 표기 필요 없음.
글꼴은 방문자 기기의 시스템 글꼴(Pretendard가 깔려 있으면 Pretendard, 아니면 Apple SD Gothic Neo·맑은 고딕·Noto Sans KR).

## 배포 순서 (GitHub Pages)

> 공개 저장소에 올리는 순간 운영 반영이므로, master의 `kind: 배포` 지시서(또는 사용자의 "배포해")를 받은 뒤에 한다.

1. **저장소 만들기** — GitHub 웹 → New repository → 이름 `jssystems-home`, **Public**, README·.gitignore 추가 없이 빈 저장소.
   (이 PC에는 `gh` CLI가 없어서 웹에서 만든다)
2. **푸시** — `git -C <js_home 경로> remote add origin https://github.com/jslabs21/jssystems-home.git` → `git -C <js_home 경로> push -u origin main`
3. **Pages 켜기** — 저장소 Settings → Pages → Build and deployment → Source **Deploy from a branch**, Branch **main** / 폴더 **/docs** → Save.
   몇 분 뒤 `https://jslabs21.github.io/jssystems-home/`에서 열린다(맞춤 도메인 전이라 하위 주소 — 404 화면만 꾸밈이 빠질 수 있음, 정상).
4. **맞춤 도메인** — 같은 화면 Custom domain에 `jssystems.kr` → Save.
   GitHub 문서: DNS를 넣기 **전에** 먼저 도메인을 Pages에 등록한다. 가비아 입력 전까지 "DNS check" 실패 표시는 정상.
   GitHub이 CNAME 파일 커밋을 만들면 다음 작업 전에 `git -C <js_home 경로> pull`.
5. **가비아 DNS 입력** — 12-01(화) 12:30 클릭엔 연결 해제 직후, 아래 표대로(사용자가 입력).
6. **HTTPS 강제** — Settings → Pages에서 DNS check 성공 → 인증서가 발급되면 **Enforce HTTPS** 체크.
   GitHub 문서: 이 옵션이 켜지기까지 최대 24시간(보통 더 빠름). 오래 안 되면 Custom domain을 지웠다 다시 Save.
7. **확인** — `https://jssystems.kr` 열림, `https://www.jssystems.kr` → jssystems.kr로 넘어감, `http://` → `https://`로 넘어감.

(선택·권장) **도메인 소유 확인** — GitHub 프로필 Settings → Pages → Add a domain → `jssystems.kr` → 화면에 나오는 TXT 값을
가비아에 호스트 `_github-pages-challenge-jslabs21`로 넣고 Verify. 도메인 탈취를 막는다. 지금 사이트에 영향이 없어 12-01 전에 넣어도 되고,
확인이 끝나도 TXT 레코드는 지우지 않는다.

## 가비아에 넣을 레코드

값 출처: GitHub Docs "Managing a custom domain for your GitHub Pages site"(2026-11-30 확인).

| 타입 | 호스트 | 값 | TTL |
|---|---|---|---|
| A | `@` | `185.199.108.153` | 기본값 |
| A | `@` | `185.199.109.153` | 기본값 |
| A | `@` | `185.199.110.153` | 기본값 |
| A | `@` | `185.199.111.153` | 기본값 |
| CNAME | `www` | `jslabs21.github.io` (가비아 화면이 끝에 점을 요구하면 `jslabs21.github.io.`) | 기본값 |

선택(IPv6) — 넣으면 IPv6 접속도 된다:

| 타입 | 호스트 | 값 |
|---|---|---|
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

주의
- **`@`·`www` 말고 다른 레코드는 건드리지 않는다** — 특히 `guide`(guide.jssystems.kr = 가이드 운영 서버), 그 밖의 하위 도메인, MX·TXT.
- `@`에 위 값 말고 다른 A·AAAA·ALIAS 레코드나 `www`에 다른 레코드가 남아 있으면 HTTPS 인증서 발급이 막힐 수 있다(GitHub 문서) — 클릭엔 레코드가 다 지워졌는지 본다.
- 와일드카드(`*`) 레코드는 GitHub이 쓰지 말라고 강하게 권한다(도메인 탈취 위험). 있으면 다른 하위 도메인이 기대고 있는지 확인한 뒤 정리.
- CAA 레코드가 있으면 `letsencrypt.org`를 허용하는 줄이 있어야 인증서가 나온다(GitHub 문서 Troubleshooting custom domains).
- DNS 반영은 최대 24시간. 확인(PowerShell): `Resolve-DnsName jssystems.kr -Type A`, `Resolve-DnsName www.jssystems.kr -Type CNAME`
