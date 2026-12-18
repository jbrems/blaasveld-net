import Image from 'next/image'
import type { Picture, PictureCrop } from '@/domains/timeline/domain'
import { COPY } from '@/ui/copy'

const FRAME_WIDTH = 320
const MAX_FRAME_HEIGHT = 260

/**
 * An old engraving or a photo, framed like the mini maps and credited as its license asks.
 */
export function EventPicture({ picture }: { picture: Picture }) {
  return (
    <figure className="w-80 shrink-0">
      <div className={`overflow-hidden rounded-xl border border-ink/15 shadow-sm ${picture.whiteBackground ? 'bg-white' : 'bg-parchment-deep'}`}>
        {picture.crop ? <CroppedImage picture={picture} crop={picture.crop} /> : <FramedImage picture={picture} />}
      </div>
      <figcaption className="mt-1.5 text-xs text-ink-soft">
        <span className="block text-ink">{picture.caption}</span>
        <span className="block">
          {picture.credit}
          {picture.license && ` · ${picture.license}`}
          {picture.sourceUrl && <> · <a href={picture.sourceUrl} className="text-brick hover:underline">{COPY.timeline.pictureSource}</a></>}
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Shows the whole picture, or covers the frame when the picture is too tall for it.
 */
function FramedImage({ picture }: { picture: Picture }) {
  const height = Math.min(MAX_FRAME_HEIGHT, Math.round(FRAME_WIDTH * picture.height / picture.width))
  return (
    <Image
      src={picture.src}
      width={picture.width}
      height={picture.height}
      alt={picture.alt}
      sizes={`${FRAME_WIDTH}px`}
      className="w-full object-cover"
      style={{ height, objectPosition: picture.focus }}
    />
  )
}

/**
 * Shows only the cropped part of the picture by scaling and shifting the whole image inside the frame.
 */
function CroppedImage({ picture, crop }: { picture: Picture, crop: PictureCrop }) {
  const scale = FRAME_WIDTH / crop.width
  return (
    // overflow-hidden keeps the aspect ratio: without it, the taller image would stretch the frame.
    <div className="overflow-hidden" style={{ aspectRatio: `${crop.width} / ${crop.height}` }}>
      <Image
        src={picture.src}
        width={picture.width}
        height={picture.height}
        alt={picture.alt}
        sizes={`${Math.ceil(picture.width * scale)}px`}
        className="h-auto max-w-none"
        style={{ width: framePercent(picture.width, crop), marginLeft: `-${framePercent(crop.x, crop)}`, marginTop: `-${framePercent(crop.y, crop)}` }}
      />
    </div>
  )
}

/**
 * Pixels of the source image as a percentage of the frame width. CSS resolves both horizontal and vertical margins
 * against the width, so this works for shifting the image up as well as left.
 */
function framePercent(pixels: number, crop: PictureCrop) {
  return `${pixels / crop.width * 100}%`
}
