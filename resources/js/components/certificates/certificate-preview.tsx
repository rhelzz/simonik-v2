import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type CertContainerStyle = CSSProperties & {
    '--cert-aspect'?: string;
};

export type FontWeight = 'normal' | 'medium' | 'semibold' | 'bold';

export type PreviewAnchor = {
    text: string;
    x: number;
    y: number;
    size: number;
    align: 'left' | 'center' | 'right';
    color: string;
    font?: string;
    weight?: FontWeight;
    maxWidth?: number | null;
    lineHeight?: number | null;
};

export type PreviewSignature = {
    url: string;
    x: number;
    y: number;
    width: number;
};

export const fontWeightClass: Record<FontWeight, string> = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
};

/** Render bold inline markup `**teks**` secara aman tanpa HTML mentah. */
export function renderFormattedText(text: string): ReactNode {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
                <strong key={index} className="font-bold">
                    {part.slice(2, -2)}
                </strong>
            );
        }

        return part;
    });
}

export function anchorStyle(
    item: Pick<
        PreviewAnchor,
        | 'x'
        | 'y'
        | 'size'
        | 'align'
        | 'color'
        | 'font'
        | 'maxWidth'
        | 'lineHeight'
    >,
): CSSProperties {
    return {
        left: `${item.x}%`,
        top: `${item.y}%`,
        transform: `translate(${
            item.align === 'center'
                ? '-50%'
                : item.align === 'right'
                  ? '-100%'
                  : '0'
        }, -50%)`,
        fontSize: `${item.size}cqw`,
        color: item.color,
        textAlign: item.align,
        fontFamily: `'${item.font ?? 'Poppins'}', serif`,
        ...(item.maxWidth
            ? {
                  width: `${item.maxWidth}%`,
                  lineHeight: item.lineHeight ?? 1.45,
              }
            : {}),
    };
}

/**
 * Render latar sertifikat + teks ter-anchor + TTD digital. Posisi x/y dalam
 * persen; ukuran teks dalam `cqw` (persen lebar) sehingga skalanya identik di
 * pratinjau editor maupun saat dicetak, berapa pun lebar wadahnya.
 */
export function CertificatePreview({
    background,
    items,
    signature,
    className,
}: {
    background: string | null;
    items: PreviewAnchor[];
    signature?: PreviewSignature | null;
    className?: string;
}) {
    const [aspectRatio, setAspectRatio] = useState<number | null>(null);

    if (!background) {
        return (
            <div
                className={cn(
                    'grid aspect-[1.414/1] w-full place-items-center rounded-xl border border-dashed border-line bg-canvas text-muted',
                    className,
                )}
            >
                <div className="flex flex-col items-center gap-1">
                    <ImageOff className="size-7" />
                    <p className="text-sm">Belum ada gambar latar</p>
                </div>
            </div>
        );
    }

    const containerStyle: CertContainerStyle = {
        '--cert-aspect': String(aspectRatio ?? 1.4142),
    };

    return (
        <div
            className={cn('@container w-full', className)}
            style={containerStyle}
        >
            <div className="relative w-full overflow-hidden">
                <img
                    src={background}
                    alt="Latar sertifikat"
                    className="block w-full"
                    onLoad={(event) => {
                        const { naturalWidth, naturalHeight } =
                            event.currentTarget;

                        if (naturalWidth > 0 && naturalHeight > 0) {
                            setAspectRatio(naturalWidth / naturalHeight);
                        }
                    }}
                />
                {items.map((item, index) => (
                    <span
                        key={index}
                        className={cn(
                            'absolute leading-tight',
                            fontWeightClass[item.weight ?? 'semibold'],
                            item.maxWidth
                                ? 'whitespace-pre-line'
                                : 'whitespace-nowrap',
                        )}
                        style={anchorStyle(item)}
                    >
                        {renderFormattedText(item.text)}
                    </span>
                ))}
                {signature && (
                    <img
                        src={signature.url}
                        alt="Tanda tangan"
                        className="absolute -translate-x-1/2 -translate-y-1/2 object-contain"
                        style={{
                            left: `${signature.x}%`,
                            top: `${signature.y}%`,
                            width: `${signature.width}%`,
                        }}
                    />
                )}
            </div>
        </div>
    );
}
