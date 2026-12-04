// Ước tính chi phí lăn bánh xe cá nhân (≤ 9 chỗ, không kinh doanh vận tải) tại TP.HCM.
// Chỉ để THAM KHẢO trên web — luôn kèm ghi chú "tạm tính, chưa trừ khuyến mãi".
// Căn cứ (kiểm lại khi có văn bản mới):
//  - Lệ phí trước bạ ô tô con tại TP.HCM: 10% (Nghị định 10/2022/NĐ-CP)
//  - Phí cấp biển số ô tô tại TP.HCM: 20.000.000 đ (Thông tư 60/2023/TT-BTC)
//  - Phí sử dụng đường bộ xe cá nhân ≤ 9 chỗ: 130.000 đ/tháng → 1.560.000 đ/năm
//  - Bảo hiểm TNDS bắt buộc (Nghị định 67/2023/NĐ-CP, gồm VAT): dưới 6 chỗ 480.700 đ; 6–11 chỗ 873.400 đ
//  - Đăng kiểm lần đầu: ước ~400.000 đ (phí kiểm định + giấy chứng nhận)
export const ROLLING_COST_UPDATED = "12/2026";

export interface RollingCost {
  listPrice: number;
  registrationTax: number;
  plateFee: number;
  roadFee: number;
  insurance: number;
  inspection: number;
  total: number;
}

export function estimateRollingCost(listPrice: number, seats: number): RollingCost {
  const registrationTax = Math.round(listPrice * 0.1);
  const plateFee = 20_000_000;
  const roadFee = 1_560_000;
  const insurance = seats >= 6 ? 873_400 : 480_700;
  const inspection = 400_000;
  return {
    listPrice,
    registrationTax,
    plateFee,
    roadFee,
    insurance,
    inspection,
    total: listPrice + registrationTax + plateFee + roadFee + insurance + inspection,
  };
}

export function formatVnd(n: number): string {
  return `${n.toLocaleString("vi-VN")} đ`;
}

/** Số chỗ từ chuỗi Sanity ("7", "7-8", "5 chỗ") → lấy số lớn nhất. */
export function seatsOf(s: string | undefined): number {
  const nums = (s ?? "").match(/\d+/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : 5;
}
