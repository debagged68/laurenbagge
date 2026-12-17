import Image from 'next/image';
import type { Photo } from '../content/site';

export function Picture({ image, priority = false, sizes = '(max-width: 760px) 100vw, 50vw' }: { image: Photo; priority?: boolean; sizes?: string }) {
  return <figure className="picture">
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} priority={priority} sizes={sizes} />
    {image.credit && <figcaption>Photography: {image.credit}</figcaption>}
  </figure>;
}
