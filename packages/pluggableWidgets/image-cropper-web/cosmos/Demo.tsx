import { ValueStatus } from "mendix";
import { ReactElement, ReactNode, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { CropperOptions, CropperSettings, LogEntry, SavedResult, useImageCropper } from "./useImageCropper";
import { ImageCropper } from "../src/ImageCropper";
import type { ImageCropperContainerProps } from "../typings/ImageCropperProps";

/**
 * In a Mendix app the picture arrives over the network, after the widget has mounted. A picture made in code is ready at
 * once, and can load before the widget's setup effect has run, which then drops the crop box it just drew. So the
 * widget mounts first and gets the picture right after, in a flush that runs its effects before the picture loads.
 */
export function Cropper({ props }: { props: ImageCropperContainerProps }): ReactElement {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        // eslint-disable-next-line @eslint-react/dom-no-flush-sync -- the picture must reach the widget before it loads
        const timer = setTimeout(() => flushSync(() => setReady(true)), 0);
        return () => clearTimeout(timer);
    }, []);
    const waiting = useMemo(
        () =>
            ({ ...props.image, status: ValueStatus.Loading, value: undefined }) as ImageCropperContainerProps["image"],
        [props.image]
    );
    return <ImageCropper {...props} image={ready ? props.image : waiting} />;
}

interface SavedInfo {
    saved: SavedResult;
    url: string;
    width: number;
    height: number;
}

/** What the widget asked the app to save: the picture, its type, its size and how often it saved. */
export function SavedResultBox({ saved }: { saved?: SavedResult }): ReactElement {
    const [info, setInfo] = useState<SavedInfo | undefined>();
    useEffect(() => {
        if (!saved) {
            return;
        }
        let current = true;
        const url = URL.createObjectURL(saved.file);
        createImageBitmap(saved.file).then(bitmap => {
            if (current) {
                setInfo({ saved, url, width: bitmap.width, height: bitmap.height });
            }
            bitmap.close();
        });
        return () => {
            current = false;
            URL.revokeObjectURL(url);
        };
    }, [saved]);
    return (
        <div className="cropper-box" data-testid="saved-result">
            <h4>Saved result</h4>
            {saved && info?.saved === saved ? (
                <>
                    <div className="cropper-checks">
                        <img src={info.url} alt="The cropped picture the widget saved" />
                    </div>
                    <dl>
                        <dt>Type</dt>
                        <dd data-field="type">{saved.file.type}</dd>
                        <dt>Size</dt>
                        <dd data-field="dimensions">
                            {info.width} × {info.height} px
                        </dd>
                        <dt>File</dt>
                        <dd data-field="bytes">{(saved.file.size / 1024).toFixed(1)} KB</dd>
                        <dt>Saved</dt>
                        <dd data-field="count">{saved.count}×</dd>
                    </dl>
                </>
            ) : (
                <p>Nothing saved yet. Move or resize the crop box.</p>
            )}
        </div>
    );
}

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="cropper-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Move the crop box.</p>
            )}
        </div>
    );
}

type DemoProps = CropperOptions & {
    overrides?: Partial<CropperSettings>;
    hint?: string;
    showSaved?: boolean;
    showLog?: boolean;
    children?: ReactNode;
};

/** The widget with the picture it saved, and the actions it ran. */
export function Demo({
    overrides,
    hint,
    showSaved = true,
    showLog = false,
    children,
    ...options
}: DemoProps): ReactElement {
    const { props, saved, log } = useImageCropper(overrides, { ...options, withAction: showLog });
    return (
        <>
            {hint && <p className="proto-idea">{hint}</p>}
            <div className="cropper-demo">
                <div className="cropper-widget">
                    <Cropper props={props} />
                    {children}
                </div>
                {(showSaved || showLog) && (
                    <div className="cropper-side">
                        {showSaved && <SavedResultBox saved={saved} />}
                        {showLog && <ActionLog log={log} />}
                    </div>
                )}
            </div>
        </>
    );
}
