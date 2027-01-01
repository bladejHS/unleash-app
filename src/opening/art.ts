/* The picture of the film and its two helpers, all grey (scripts/opening.mjs). */
export interface Art { picture: HTMLImageElement; near: HTMLImageElement; patch: HTMLImageElement }

async function load(name: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `${import.meta.env.BASE_URL}opening/${name}.webp`;
  await image.decode();
  return image;
}

export async function loadArt(): Promise<Art> {
  const [picture, near, patch] = await Promise.all([load('beast'), load('near'), load('patch')]);
  return { picture, near, patch };
}
