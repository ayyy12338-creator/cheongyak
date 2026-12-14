// 청약홈 분양정보를 받아 data/announcements.json 으로 저장합니다. (Node 20+)
// 필드 확인: DATA_GO_KR_KEY=키 node scripts/fetch.mjs --debug
import { mkdirSync, writeFileSync } from "node:fs";

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error("DATA_GO_KR_KEY 환경변수가 없습니다."); process.exit(1); }

// 확인 필요: 활용신청 페이지 "상세기능" 탭의 요청주소와 같은지 확인하세요.
const URL_BASE = process.env.API_URL || "https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancDetail";
const AREA = process.env.AREA || "경기";
const DAYS = 90; // 모집공고일이 최근 90일 이내인 공고만 조회

// 확인 필요: 응답 필드명 (다르면 여기만 고치세요)
const F = {
  id: ["HOUSE_MANAGE_NO", "PBLANC_NO"], name: "HOUSE_NM", area: "SUBSCRPT_AREA_CODE_NM",
  addr: "HSSPLY_ADRES", type: "HOUSE_DTL_SECD_NM", url: "PBLANC_URL",
  a: "RCRIT_PBLANC_DE", s: "SPSPLY_RCEPT_BGNDE", r: "GNRL_RNK1_CRSPAREA_RCEPT_BGNDE",
  q: "GNRL_RNK2_CRSPAREA_RCEPT_BGNDE", w: "PRZWNER_PRESNATN_DE", c: "CNTRCT_CNCLS_BGNDE",
};

const kst = (o = 0) => new Date(Date.now() + 9 * 36e5 + o * 864e5).toISOString().slice(0, 10);
const today = kst(), since = kst(-DAYS);

const rows = [];
for (let page = 1; page <= 20; page++) {
  const u = new URL(URL_BASE);
  u.searchParams.set("serviceKey", KEY); // Decoding 키를 쓰세요 (자동 인코딩됨)
  u.searchParams.set("page", page);
  u.searchParams.set("perPage", 100);
  u.searchParams.set("cond[SUBSCRPT_AREA_CODE_NM::EQ]", AREA);
  u.searchParams.set("cond[RCRIT_PBLANC_DE::GTE]", since);
  const res = await fetch(u);
  if (!res.ok) { console.error("API 오류", res.status, (await res.text()).slice(0, 300)); process.exit(1); }
  const j = await res.json();
  const data = j.data || [];
  rows.push(...data);
  if (!data.length || rows.length >= (j.matchCount ?? j.totalCount ?? 0)) break;
}
if (process.argv.includes("--debug")) console.log(Object.keys(rows[0] || {}), rows[0]);

const d10 = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
const all = rows.map((r) => {
  const d = {};
  for (const k of ["a", "s", "r", "q", "w", "c"]) d[k] = d10(r[F[k]]);
  const t = r[F.type] || "";
  return {
    id: F.id.map((k) => r[k]).join("-"), n: r[F.name] || "", r: r[F.addr] || r[F.area] || "",
    t: !t || t.includes("민영") ? "민영" : "공공",
    url: (r[F.url] || "").replace(/^http:\/\//, "https://") || null, d,
  };
});

if (rows.length && !all.some((x) => Object.values(x.d).some(Boolean))) {
  console.error("날짜 필드를 읽지 못했습니다. --debug 로 응답 필드명을 확인하고 F 를 고치세요.");
  process.exit(1);
}

const next = (x) => Object.values(x.d).filter((v) => v && v >= today).sort()[0];
const items = all.filter((x) => x.n && next(x)).sort((a, b) => next(a).localeCompare(next(b)));

mkdirSync("data", { recursive: true });
writeFileSync("data/announcements.json", JSON.stringify({ updated: today, items }, null, 1));
console.log(`${items.length}건 저장 (조회 ${rows.length}건)`);
