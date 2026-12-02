import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ui } from "./ui";

// Password field with an eye button to show or hide what was typed.
export function PasswordInput(props: Omit<ComponentProps<"input">, "type" | "className">) {
    const [visible, setVisible] = useState(false);
    const Icon = visible ? EyeOff : Eye;
    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={`${ui.input} pr-10`} />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-zinc-400 hover:text-zinc-700 focus-visible:text-zinc-700 focus-visible:outline-none"
            >
                <Icon className="size-4" />
            </button>
        </div>
    );
}
