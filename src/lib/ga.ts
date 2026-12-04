/** Script nội tuyến khởi tạo hàng đợi gtag (chạy trước khi tải gtag.js). */
export function gaInlineInit(gaId: string): string {
  const id = JSON.stringify(gaId);
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${id});`;
}
