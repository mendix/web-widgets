import { expect, onTestFinished, test, vi } from "vitest";
import { page } from "vitest/browser";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { Big } from "big.js";
import { TakePicture } from "../src/javascriptsource/webactions/actions/TakePicture.js";

// The runtime passes an enumeration value by its key, not by the qualified name in the action's JSDoc.
type PictureQuality = "original" | "low" | "medium" | "high" | "custom";
type ImageObject = ReturnType<typeof imageObject>;
const takePicture = TakePicture as unknown as (
    picture: ImageObject,
    showConfirmationScreen: boolean,
    pictureQuality: PictureQuality,
    maximumWidth?: Big,
    maximumHeight?: Big
) => Promise<boolean>;

const GUID = "281474976710657";

function imageObject() {
    return {
        inheritsFrom: (entity: string) => entity === "System.Image",
        getEntity: () => "MyFirstModule.Photo",
        getGuid: () => GUID,
        set: vi.fn()
    };
}

const takePictureButton = page.getByRole("button", { name: "Take picture" });

/** Starts the action and waits until the camera shows its picture, as a user would before pressing the button. */
async function openCamera(...args: Parameters<typeof takePicture>): Promise<{ result: Promise<boolean> }> {
    const result = takePicture(...args);
    onTestFinished(closeLeftoverCamera);
    await expect.element(takePictureButton).toBeVisible();
    await expect
        .poll(() => document.querySelector("video")?.readyState ?? 0, { timeout: 10_000 })
        .toBeGreaterThanOrEqual(HTMLMediaElement.HAVE_CURRENT_DATA);
    return { result };
}

// A test that fails halfway leaves the camera screen open, and the next test would find two.
function closeLeftoverCamera(): void {
    for (const video of document.querySelectorAll("video")) {
        (video.srcObject as MediaStream | null)?.getTracks().forEach(track => track.stop());
    }
    document
        .querySelectorAll(".take-picture-wrapper, .take-picture-confirm-wrapper")
        .forEach(screen => screen.remove());
}

async function cameraStream(): Promise<MediaStream> {
    return vi.mocked(navigator.mediaDevices.getUserMedia).mock.results[0].value;
}

async function savedPicture(): Promise<{ name: string; type: string; width: number; height: number }> {
    expect(mx.data.saveDocument).toHaveBeenCalledOnce();
    const [guid, name, , blob] = mx.data.saveDocument.mock.calls[0];
    expect(guid).toBe(GUID);
    const { width, height } = await createImageBitmap(blob);
    return { name, type: blob.type, width, height };
}

test("stores a picture of the custom maximum size as a PNG on the image object", async () => {
    vi.spyOn(navigator.mediaDevices, "getUserMedia");
    const picture = imageObject();
    const { result } = await openCamera(picture, false, "custom", new Big(320), new Big(240));

    await takePictureButton.click();

    expect(await result).toBe(true);
    const saved = await savedPicture();
    expect(saved).toEqual({ name: expect.stringMatching(/\.png$/), type: "image/png", width: 320, height: 240 });
    expect(picture.set).toHaveBeenCalledWith("Name", saved.name);
    expect(mx.data.commit).toHaveBeenCalledWith(expect.objectContaining({ mxobj: picture }));
    expect(mx.ui.hideProgress).toHaveBeenCalledWith(mx.ui.showProgress.mock.results[0].value);
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    expect((await cameraStream()).getVideoTracks().map(track => track.readyState)).toEqual(["ended"]);
});

test("shows the picture for review: Close goes back to the camera, Save stores it", async () => {
    const { result } = await openCamera(imageObject(), true, "low");
    const review = (): Element | null => document.querySelector(".take-picture-image");

    await takePictureButton.click();
    await expect.poll(review).toBeVisible();
    await expect.element(takePictureButton).not.toBeInTheDocument();
    await page.getByRole("button", { name: "Close" }).click();

    await expect.poll(review).toBeNull();
    await expect.element(takePictureButton).toBeVisible();
    expect(mx.data.saveDocument).not.toHaveBeenCalled();

    await takePictureButton.click();
    await page.getByRole("button", { name: "Save" }).click();

    expect(await result).toBe(true);
    expect((await savedPicture()).type).toBe("image/png");
    expect(review()).toBeNull();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

test("closing the camera stores nothing, removes the camera view and turns the camera off", async () => {
    vi.spyOn(navigator.mediaDevices, "getUserMedia");
    const { result } = await openCamera(imageObject(), false, "medium");

    await page.getByRole("button", { name: "Close" }).click();

    expect(await result).toBe(false);
    expect(mx.data.saveDocument).not.toHaveBeenCalled();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    expect((await cameraStream()).getVideoTracks().map(track => track.readyState)).toEqual(["ended"]);
});

// Bug (axe image-alt): the icons of the Take picture and Close buttons are images without an alt text.
test.fails("the camera screen is accessible", async () => {
    await openCamera(imageObject(), false, "medium");

    await expectAccessible(page.getByRole("dialog").element());
});

// Bug: the maximum size is passed to the camera as an exact size, so Chromium crops the camera's 16:9 picture to
// the requested box (640 × 640 here) instead of scaling it down within it.
test.fails("keeps the camera's aspect ratio within the custom maximum size", async () => {
    vi.spyOn(navigator.mediaDevices, "getUserMedia");
    const { result } = await openCamera(imageObject(), false, "custom", new Big(640), new Big(640));
    const camera = (await cameraStream()).getVideoTracks()[0].getCapabilities();
    const cameraAspectRatio = camera.width!.max! / camera.height!.max!;

    await takePictureButton.click();

    expect(await result).toBe(true);
    const { width, height } = await savedPicture();
    expect(Math.max(width, height)).toBe(640);
    expect(width / height).toBeCloseTo(cameraAspectRatio, 1);
});
