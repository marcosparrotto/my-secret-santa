export function whatsappUrl(phone: string, message: string, mobile: boolean) {
  const host = mobile ? "api.whatsapp.com" : "web.whatsapp.com";
  return `https://${host}/send?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(message)}`;
}
