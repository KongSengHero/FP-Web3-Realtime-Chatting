import type { ReactNode } from "react";
import { X } from "lucide-react";

type Props = { title: string; onClose: () => void; children: ReactNode };

export function Modal({ title, onClose, children }: Props) {
    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-900/30 p-4"
            onClick={onClose}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-semibold">{title}</h2>
                    <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900">
                        <X className="size-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
