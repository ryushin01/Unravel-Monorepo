import { render } from "@testing-library/react";
import { IntroScene } from "./intro-scene";

// jsdom에는 캔버스·이미지 디코딩이 없어 그리기 호출을 세는 가짜 2D 컨텍스트로 장면이 끝까지 그려지는지 본다.
const TEXTURE_BYTES = 1024 * 512 * 4;

function fakeContext() {
  const calls: Record<string, number> = {};
  const count = (name: string) => () => {
    calls[name] = (calls[name] ?? 0) + 1;
  };
  const names = [
    "clearRect",
    "beginPath",
    "arc",
    "fill",
    "fillRect",
    "stroke",
    "moveTo",
    "lineTo",
    "ellipse",
    "save",
    "restore",
    "clip",
    "setTransform",
    "drawImage",
    "putImageData",
  ];
  const context: Record<string, unknown> = {
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    // 육지처럼 밝은 파란 성분을 가진 지도
    getImageData: () => ({ data: new Uint8ClampedArray(TEXTURE_BYTES).fill(200) }),
  };
  for (const name of names) context[name] = count(name);
  return { context, calls };
}

describe("인트로 장면", () => {
  it("지도를 불러오면 별·지구·지진 점·눈금을 그린다", () => {
    const { context, calls } = fakeContext();
    const getContext = jest
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockImplementation(() => context as unknown as CanvasRenderingContext2D);
    jest.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 1000,
      height: 600,
    } as DOMRect);
    // 움직임 줄이기: 한 번만 그린다.
    window.matchMedia = ((query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    window.ResizeObserver = class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback([], this);
      }
      disconnect() {}
      unobserve() {}
    };
    window.requestAnimationFrame = (callback) => {
      callback(0);
      return 1;
    };
    window.cancelAnimationFrame = () => {};
    window.Image = class {
      onload: (() => void) | null = null;
      set src(_value: string) {
        this.onload?.();
      }
    } as unknown as typeof window.Image;

    const { unmount } = render(<IntroScene />);
    expect(calls.arc).toBeGreaterThan(100); // 별
    expect(calls.drawImage).toBeGreaterThan(0); // 지구
    expect(calls.fillRect).toBeGreaterThan(0); // 지진 점
    expect(calls.stroke).toBeGreaterThan(10); // 눈금·경위선
    unmount();
    getContext.mockRestore();
  });
});
