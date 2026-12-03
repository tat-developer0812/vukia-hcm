// Báo cáo tháng từ DB tracking riêng (Neon): khách, trang, nguồn, lead.
// Không in tên / SĐT khách (báo cáo có thể gửi cho người khác).
//
// Chạy:  node --env-file=.env.local scripts/monthly-report.mjs            (tháng hiện tại)
//        node --env-file=.env.local scripts/monthly-report.mjs 2026-11    (tháng chỉ định)
// Kết quả: ../docs/reports/bao-cao-thang-YYYY-MM.md

import { neon } from "@neondatabase/serverless";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Thiếu DATABASE_URL (chạy với --env-file=.env.local)");
  process.exit(1);
}
const sql = neon(url);

const arg = process.argv[2];
const now = new Date();
const month = arg && /^\d{4}-\d{2}$/.test(arg)
  ? arg
  : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
const [y, m] = month.split("-").map(Number);
const prevMonth = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;

// Ranh giới tháng theo giờ Việt Nam
const range = (ym) => {
  const [yy, mm] = ym.split("-").map(Number);
  const start = `${ym}-01 00:00:00+07`;
  const end = mm === 12 ? `${yy + 1}-01-01 00:00:00+07` : `${yy}-${String(mm + 1).padStart(2, "0")}-01 00:00:00+07`;
  return [start, end];
};
const [S, E] = range(month);
const [PS, PE] = range(prevMonth);

const JUNK = String.raw`^/(wp-|xmlrpc)|\.(php|env|asp|aspx|jsp)$`;

async function summary(s, e) {
  const [r] = await sql`
    SELECT
      COUNT(DISTINCT visitor_id)::int AS visitors,
      COUNT(*) FILTER (WHERE name = 'pageview')::int AS pageviews,
      COUNT(*) FILTER (WHERE name = 'phone_click')::int AS phone,
      COUNT(*) FILTER (WHERE name = 'zalo_click')::int AS zalo,
      COUNT(*) FILTER (WHERE name = 'quote_modal_open')::int AS modal
    FROM events
    WHERE created_at >= ${s}::timestamptz AND created_at < ${e}::timestamptz
      AND coalesce(path, '') !~* ${JUNK}`;
  const [l] = await sql`
    SELECT COUNT(*)::int AS leads, COUNT(DISTINCT phone)::int AS uniq
    FROM leads WHERE created_at >= ${s}::timestamptz AND created_at < ${e}::timestamptz`;
  return { ...r, ...l };
}

const cur = await summary(S, E);
const prev = await summary(PS, PE);

const topPages = await sql`
  SELECT path, COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors
  FROM events
  WHERE name = 'pageview' AND created_at >= ${S}::timestamptz AND created_at < ${E}::timestamptz
    AND coalesce(path, '') !~* ${JUNK}
  GROUP BY path ORDER BY visitors DESC LIMIT 15`;

// Nguồn: lấy referrer của sự kiện đầu tiên mỗi visitor trong tháng
const sources = await sql`
  WITH first_ev AS (
    SELECT DISTINCT ON (visitor_id) visitor_id, referrer, props
    FROM events
    WHERE created_at >= ${S}::timestamptz AND created_at < ${E}::timestamptz
      AND coalesce(path, '') !~* ${JUNK}
    ORDER BY visitor_id, created_at
  )
  SELECT
    CASE
      WHEN props ? 'gclid' OR props ? 'gbraid' OR props ? 'wbraid' OR props->>'utm_medium' ILIKE 'cpc' THEN 'Google Ads / quảng cáo'
      WHEN referrer ~* '(google\.|bing\.com|yahoo\.com|coccoc\.com|duckduckgo|googlequicksearchbox)' THEN 'Tìm kiếm tự nhiên'
      WHEN referrer ~* '(facebook\.com|fb\.com|instagram\.com|zalo|tiktok\.com|youtube\.com)' THEN 'Mạng xã hội'
      WHEN referrer IS NULL OR referrer = '' OR referrer ~* 'kiagovaphcm\.com' THEN 'Trực tiếp'
      ELSE 'Website khác'
    END AS channel,
    COUNT(*)::int AS visitors
  FROM first_ev GROUP BY 1 ORDER BY 2 DESC`;

const leadsBy = (col) => sql.query(
  `SELECT coalesce(${col}, '(không rõ)') AS k, COUNT(*)::int AS n FROM leads
   WHERE created_at >= $1::timestamptz AND created_at < $2::timestamptz GROUP BY 1 ORDER BY 2 DESC`,
  [S, E],
);
const leadsByPage = await leadsBy("page");
const leadsByCar = await leadsBy("car");
const leadsByChannel = await sql`
  SELECT
    CASE
      WHEN gclid IS NOT NULL OR source->'last'->>'utm_medium' ILIKE 'cpc' THEN 'Google Ads / quảng cáo'
      WHEN source->'last'->>'ref' ~* '(google\.|bing\.com|yahoo\.com|coccoc\.com|googlequicksearchbox)' THEN 'Tìm kiếm tự nhiên'
      WHEN source->'last'->>'ref' ~* '(facebook|zalo|instagram|tiktok|youtube)' OR source->'last' ? 'fbclid' THEN 'Mạng xã hội'
      WHEN source IS NULL THEN '(chưa ghi nguồn — lead trước 12/2026)'
      ELSE 'Trực tiếp / khác'
    END AS k,
    COUNT(*)::int AS n
  FROM leads WHERE created_at >= ${S}::timestamptz AND created_at < ${E}::timestamptz
  GROUP BY 1 ORDER BY 2 DESC`;

const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");
const delta = (a, b) => (b ? `${a >= b ? "+" : ""}${(((a - b) / b) * 100).toFixed(0)}%` : "—");
const table = (head, rows) =>
  rows.length
    ? [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n")
    : "_Không có dữ liệu._";

const md = `# Báo cáo tháng ${m}/${y} — kiagovaphcm.com

> Nguồn: DB tracking riêng (Neon), chỉ tính production, đã lọc bot/đường dẫn rác. Tạo lúc ${new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.
> Số liệu GA4 / Search Console có thể lệch đôi chút do cách đếm khác nhau.

## Tổng quan

${table(["Chỉ số", `T${m}/${y}`, `Tháng trước`, "Thay đổi"], [
  ["Khách truy cập", cur.visitors, prev.visitors, delta(cur.visitors, prev.visitors)],
  ["Lượt xem trang", cur.pageviews, prev.pageviews, delta(cur.pageviews, prev.pageviews)],
  ["Lead (form)", cur.leads, prev.leads, delta(cur.leads, prev.leads)],
  ["Bấm gọi điện", cur.phone, prev.phone, delta(cur.phone, prev.phone)],
  ["Bấm Zalo", cur.zalo, prev.zalo, delta(cur.zalo, prev.zalo)],
  ["Tỷ lệ chuyển đổi (lead / khách)", pct(cur.leads, cur.visitors), pct(prev.leads, prev.visitors), ""],
])}

## Khách đến từ đâu

${table(["Kênh", "Khách", "Tỷ trọng"], sources.map((r) => [r.channel, r.visitors, pct(r.visitors, cur.visitors)]))}

## Trang được xem nhiều nhất

${table(["Trang", "Khách", "Lượt xem"], topPages.map((r) => [`\`${r.path}\``, r.visitors, r.views]))}

## Lead

**Theo kênh**

${table(["Kênh", "Lead"], leadsByChannel.map((r) => [r.k, r.n]))}

**Theo trang gửi form**

${table(["Trang", "Lead"], leadsByPage.map((r) => [r.k, r.n]))}

**Theo dòng xe quan tâm**

${table(["Dòng xe", "Lead"], leadsByCar.map((r) => [r.k, r.n]))}
`;

const out = resolve(dirname(fileURLToPath(import.meta.url)), `../../docs/reports/bao-cao-thang-${month}.md`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, md);
console.log(`✔ Đã ghi ${out}`);
console.log(`  Khách ${cur.visitors} · Lead ${cur.leads} · Gọi ${cur.phone} · Zalo ${cur.zalo}`);
