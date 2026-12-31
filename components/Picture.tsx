import Image from 'next/image';
import type { ReactNode } from 'react';
import { isVenuePhoto } from '../lib/venue-photos';
import { visiblePhoto } from '../lib/site';
import { instagramPostUrl } from '../lib/instagram';
import { labels, siteConfig, type Photo } from '../content/site';

export function Picture({ image, priority = false, sizes = siteConfig.imageSizes.default, displayTreatment, figureClassName, frameClassName, overlay, linkToSource = false }: { image: Photo; priority?: boolean; sizes?: string; displayTreatment?: string; figureClassName?: string; frameClassName?: string; overlay?: ReactNode; linkToSource?: boolean }) {
  if (!visiblePhoto(image)) return null;
  const instagram=instagramPostUrl(image.sourceUrl);
  const imageElement=<Image src={image.src} alt={image.alt} width={image.width} height={image.height} priority={priority} sizes={sizes} unoptimized={image.src.startsWith('/api/media/') || isVenuePhoto(image)} />;
  const licenseLabel=image.licenseLabel ?? image.licenseUrl;
  const displayLicenseLabel=displayTreatment ? licenseLabel?.replace(/\s*·\s*unmodified$/i, '') : licenseLabel;
  const hideCredit=linkToSource||instagram||image.src.startsWith('/images/instagram/');
  const attributionUrl=linkToSource&&(image.credit||image.licenseUrl)?'/privacy#schedule-image-sources':undefined;
  const linkUrl=instagram||linkToSource?image.sourceUrl??attributionUrl:undefined;
  const linkLabel=instagram?labels.instagramPhotoLink:image.sourceUrl?labels.viewPhotoSource:labels.viewPhotoAttribution;
  const visual=linkUrl?<a className={instagram?'picture-instagram-source':'picture-original-source'} href={linkUrl} aria-label={image.alt+' — '+linkLabel} data-no-analytics>{imageElement}</a>:imageElement;
  return <figure className={'picture'+(figureClassName?' '+figureClassName:'')}>
    {frameClassName?<div className={frameClassName}>{visual}{overlay}</div>:visual}
    {(image.subjectTitle||(!hideCredit&&(image.credit || image.sourceUrl || image.licenseUrl || image.reviewOnly))) && <figcaption>
      {image.subjectTitle&&<strong className="photo-subject">{image.subjectTitle}</strong>}
      {!hideCredit&&<>
        {image.credit && <span>{labels.photographyCredit} {image.credit} </span>}
        {image.sourceUrl && <a href={image.sourceUrl} data-no-analytics>{image.sourceLabel ?? image.sourceUrl}</a>}
        {image.licenseUrl && <span> · <a href={image.licenseUrl} data-no-analytics>{displayLicenseLabel}</a>{displayTreatment&&<> · {displayTreatment}</>}</span>}
        {image.reviewOnly && <span className="image-review">{labels.imageReview}</span>}
      </>}
    </figcaption>}
  </figure>;
}
