import { MaximizeIcon, PlayIcon, Volume2Icon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import type { QuestionVideoData } from '@/features/questionnaire/types'

export function QuestionVideo({ title, src, captionsSrc, rutubeId }: QuestionVideoData) {
  return (
    <Card className="bg-background py-0 ring-0 lg:py-(--card-spacing) lg:ring-1">
      <CardContent className="grid gap-3 px-0 lg:gap-5 lg:px-(--card-spacing)">
        <h2 className="text-body font-semibold lg:order-1 lg:text-h3">{title}</h2>
        {rutubeId ? (
          <iframe
            title={title}
            src={`https://rutube.ru/play/embed/${rutubeId}/`}
            className="aspect-video w-full rounded-lg bg-secondary"
            allowFullScreen
            loading="lazy"
          />
        ) : src ? (
          <video
            aria-label={title}
            className="aspect-video w-full rounded-lg bg-secondary"
            controls
            preload="metadata"
            src={src}
          >
            {captionsSrc && (
              <track kind="captions" src={captionsSrc} srcLang="ru" label="Русский" />
            )}
          </video>
        ) : (
          <div
            aria-hidden="true"
            className="relative grid aspect-[1.45] place-items-center overflow-hidden rounded-lg bg-secondary lg:aspect-video"
          >
            <span className="grid size-13 place-items-center rounded-full bg-background text-primary lg:size-22 lg:bg-primary lg:text-background">
              <PlayIcon className="size-5 lg:fill-current" />
            </span>
            <div className="absolute inset-x-0 bottom-0 flex h-9 items-center gap-3 bg-foreground px-3 text-caption text-background lg:h-11">
              <PlayIcon className="size-3 shrink-0" />
              <span>0:00 / 0:00</span>
              <span className="ml-auto flex items-center gap-3 lg:hidden">
                <Volume2Icon className="size-4" />
                <MaximizeIcon className="size-4" />
              </span>
              <span className="hidden h-1 grow rounded-full bg-background/30 lg:block" />
            </div>
          </div>
        )}
        {!src && !rutubeId && (
          <p className="text-small text-muted-foreground lg:order-2">
            Видео к этому вопросу пока не добавлено.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
