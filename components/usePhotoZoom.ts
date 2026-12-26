import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
const center = { x: 0, y: 0 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(n, limit));

export function usePhotoZoom(src: string | undefined, navigate: (step: number) => void) {
    const frame = useRef<HTMLDivElement>(null);
    const toggle = useRef<() => void>();
    const [zoomed, setZoomed] = useState(false);

    useEffect(() => {
        const area = frame.current;
        const image = area?.querySelector("img");
        if (!src || !area || !image) return;

        // Keep high-frequency pointer updates off the React render path.
        const pointers = new Map<number, Point>();
        let scale = 1, x = 0, y = 0;
        let start: Point | null = null;
        let tap: { point: Point; time: number } | null = null;
        const point = (e: MouseEvent) => {
            const box = area.getBoundingClientRect();
            return { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top - box.height / 2 };
        };

        // Keep the image point under the fingers stationary as their distance changes.
        const transform = (requested: number, from = center, to = from, animate = false) => {
            const next = Math.max(1, Math.min(4, requested));
            const ratio = next / scale;
            const maxX = Math.max(0, (image.offsetWidth * next - area.clientWidth) / 2);
            const maxY = Math.max(0, (image.offsetHeight * next - area.clientHeight) / 2);
            x = clamp(to.x + (x - from.x) * ratio, maxX);
            y = clamp(to.y + (y - from.y) * ratio, maxY);
            if ((scale > 1) !== (next > 1)) setZoomed(next > 1);
            scale = next;
            image.style.transition = animate ? "transform .2s var(--ease)" : "none";
            image.style.transform = scale === 1 ? "" : `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        };
        const toggleAt = (at: Point) => transform(scale > 1 ? 1 : 2.5, at, at, true);
        toggle.current = () => toggleAt(center);

        const controller = new AbortController();
        const { signal } = controller;
        area.addEventListener("pointerdown", e => {
            if (e.button !== 0 || pointers.size >= 2) return;
            area.setPointerCapture(e.pointerId);
            const at = point(e);
            pointers.set(e.pointerId, at);
            // Once two fingers have touched, neither release can trigger a swipe or tap.
            start = pointers.size === 1 ? at : null;
            if (!start) tap = null;
        }, { signal });

        area.addEventListener("pointermove", e => {
            const previous = pointers.get(e.pointerId);
            if (!previous) return;
            const at = point(e);
            const other = [...pointers.values()].find(p => p !== previous);
            pointers.set(e.pointerId, at);
            if (other) {
                const factor = distance(at, other) / Math.max(1, distance(previous, other));
                transform(scale * factor, midpoint(previous, other), midpoint(at, other));
            } else if (scale > 1) {
                transform(scale, previous, at);
            }
        }, { signal });

        area.addEventListener("pointerup", e => {
            if (!pointers.delete(e.pointerId)) return;
            if (!start) {
                if (!pointers.size && scale < 1.03) transform(1);
                return;
            }
            const at = point(e);
            const dx = at.x - start.x, dy = at.y - start.y;
            start = null;
            if (Math.hypot(dx, dy) < 8) {
                const repeat = tap && e.timeStamp - tap.time < 320 && distance(tap.point, at) < 32;
                if (e.pointerType === "mouse" ? !repeat : repeat) toggleAt(at);
                tap = repeat ? null : { point: at, time: e.timeStamp };
            } else {
                tap = null;
                if (scale === 1 && Math.abs(dx) > Math.max(50, Math.abs(dy))) navigate(dx > 0 ? -1 : 1);
            }
        }, { signal });

        const cancel = (e: PointerEvent) => {
            if (!pointers.delete(e.pointerId)) return;
            start = tap = null;
        };
        area.addEventListener("pointercancel", cancel, { signal });
        area.addEventListener("lostpointercapture", cancel, { signal });
        area.addEventListener("wheel", e => {
            e.preventDefault();
            const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
            transform(scale * Math.exp(-pixels * (e.ctrlKey ? .01 : .003)), point(e));
        }, { passive: false, signal });

        const resize = new ResizeObserver(() => {
            if (scale > 1) transform(scale);
        });
        resize.observe(area);
        resize.observe(image);
        return () => {
            controller.abort();
            resize.disconnect();
            toggle.current = undefined;
            setZoomed(false);
        };
    }, [src, navigate]);

    return { frame, zoomed, toggleZoom: () => toggle.current?.() };
}
