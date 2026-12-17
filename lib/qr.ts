import QRCode from "qrcode";

export async function generateQRCodeDataUrl(text: string): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      width: 280,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });
  } catch (err) {
    console.error("Failed to generate QR Code Data URL:", err);
    // Simple inline SVG fallback Data URL encoding
    const encoded = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#fff"/><rect x="20" y="20" width="160" height="160" fill="none" stroke="#e50914" stroke-width="8"/><text x="100" y="105" font-family="sans-serif" font-size="14" fill="#000" text-anchor="middle" font-weight="bold">${text}</text></svg>`
    );
    return `data:image/svg+xml;utf8,${encoded}`;
  }
}
