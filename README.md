# 청약 일정 매니저

GitHub Actions가 하루 두 번 청약홈 분양정보를 받아 `data/announcements.json`에 저장하고, `index.html`이 그 파일을 읽습니다. 인증키는 브라우저로 나가지 않습니다.

## 설정
1. 새 저장소를 만들고 이 폴더의 파일을 모두 올립니다 (`.github` 폴더 포함). 무료 GitHub Pages를 쓰려면 공개 저장소로 만드세요.
2. Settings → Secrets and variables → Actions → New repository secret
   - 이름: `DATA_GO_KR_KEY`, 값: 공공데이터포털의 **Decoding** 인증키
3. Settings → Pages → Deploy from a branch → `main` / `/ (root)`
4. Actions 탭 → update-announcements → Run workflow 로 첫 수집을 실행하고 로그를 확인합니다.

## 실패하면
- `scripts/fetch.mjs`의 `URL_BASE`가 활용신청 페이지 "상세기능" 탭의 요청주소와 같은지 확인하세요.
- "날짜 필드를 읽지 못했습니다"가 뜨면 내 컴퓨터에서 `DATA_GO_KR_KEY=키 node scripts/fetch.mjs --debug` 로 실제 응답 필드명을 보고, 파일 위쪽의 `F` 매핑을 고치세요.
- 내 단지 목록과 체크 상태는 각자 브라우저에 저장됩니다.
