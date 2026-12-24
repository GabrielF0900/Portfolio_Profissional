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

/** Carrega uma textura que dá a volta em uma esfera e já a envia para a placa de vídeo. */
export async function loadWrappingTexture(
  renderer: WebGLRenderer,
  url: string,
  anisotropy = 8,
): Promise<Texture> {
  const texture = new Texture(await loadImage(url));
  texture.wrapS = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = Math.min(anisotropy, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  return texture;
}
