const MAX_WIDTH = 480;
const MAX_HEIGHT = 240;

/**
 * Draws SVG markup as a PNG data URL, for places that can't show SVG (the PDF).
 * The markup is made for inline use. As an image it also needs a namespace, or
 * no browser loads it, and a width and height, or Firefox draws nothing.
 */
export async function svgToPngDataUrl(svg: string, targetWidth = 320): Promise<string> {
  const [, , width, height] = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 80 40").split(/[\s,]+/).map(Number);
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = Math.round((targetWidth * height) / width);

  const image = new Image();
  const namespace = svg.includes('xmlns="') ? "" : ' xmlns="http://www.w3.org/2000/svg"';
  const standalone = svg.replace("<svg", `<svg${namespace} width="${canvas.width}" height="${canvas.height}"`);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(standalone)}`;
  await image.decode();

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

/**
 * Shrinks a logo to a small PNG data URL. The invoice draft lives in
 * localStorage (about 5 MB in all), and the PDF can only draw PNG and JPG.
 */
export async function logoToDataUrl(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const width = image.naturalWidth || MAX_WIDTH;
    const height = image.naturalHeight || MAX_HEIGHT;
    const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
