import { useEffect, useRef, useState, type KeyboardEvent } from "react";

// The native modal provides background inertness and restores focus on dismissal.
export function useModal() {
    const ref = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState(false);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    function show() {
        const dialog = ref.current;
        if (!dialog || dialog.open) return;
        const root = document.documentElement;
        root.style.setProperty("--scrollbar", window.innerWidth - root.clientWidth + "px");
        dialog.showModal();
        dialog.scrollTop = 0;
        setOpen(true);
    }

    function close(after?: () => void) {
        const dialog = ref.current;
        if (!dialog || !dialog.open || dialog.dataset.leaving) return;
        dialog.dataset.leaving = "true";
        const finish = () => {
            delete dialog.dataset.leaving;
            dialog.close();
            document.documentElement.style.removeProperty("--scrollbar");
            setOpen(false);
            after?.();
        };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
        else timer.current = window.setTimeout(finish, 200);
    }

    function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
        if (event.key !== "Tab") return;
        const items = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]");
        const first = items[0], last = items[items.length - 1];
        if ((event.shiftKey && document.activeElement === first) ||
            (!event.shiftKey && document.activeElement === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
        }
    }

    return {
        show, close, open, trapTab,
        props: {
            ref,
            onCancel: (event: React.SyntheticEvent) => { event.preventDefault(); close(); },
            onClick: (event: React.MouseEvent<HTMLDialogElement>) => {
                if (event.target === event.currentTarget) close();
            },
        },
    };
}

export function CloseButton({ label, close }: { label: string; close: () => void }) {
    return <button className="bars cross" aria-label={label} onClick={() => close()}><span /><span /></button>;
}
