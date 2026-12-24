import {
  LinearMipmapLinearFilter,
  RepeatWrapping,
  Texture,
  type WebGLRenderer,
} from "three";

export async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

interface TextureOptions {
  anisotropy?: number;
  wrapsAround?: boolean;
}

/** Carrega uma imagem com versões reduzidas e já a envia para a placa de vídeo. */
export async function loadTexture(
  renderer: WebGLRenderer,
  url: string,
  { anisotropy = 8, wrapsAround = false }: TextureOptions = {},
): Promise<Texture> {
  const texture = new Texture(await loadImage(url));
  if (wrapsAround) texture.wrapS = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = Math.min(anisotropy, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  return texture;
}

/** Textura que dá a volta em uma esfera. */
export function loadWrappingTexture(
  renderer: WebGLRenderer,
  url: string,
  anisotropy?: number,
): Promise<Texture> {
  return loadTexture(renderer, url, { anisotropy, wrapsAround: true });
}
