import Image from 'next/image';
import { labels, siteConfig, type Photo } from '../content/site';

export function Picture({ image, priority = false, sizes = siteConfig.imageSizes.default }: { image: Photo; priority?: boolean; sizes?: string }) {
  return <figure className="picture">
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} priority={priority} sizes={sizes} />
    {image.credit && <figcaption>{labels.photographyCredit} {image.credit}</figcaption>}
  </figure>;
}
