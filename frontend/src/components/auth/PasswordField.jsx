import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Input from "../common/Input.jsx";

function PasswordField({ autoComplete, error, id, label, name, register }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <Input
                autoComplete={autoComplete}
                error={error}
                id={id}
                inputClassName="pr-12"
                label={label}
                placeholder={label}
                type={visible ? "text" : "password"}
                {...register(name)}
            />
            <button
                aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                aria-pressed={visible}
                className="absolute right-3 top-[34px] grid size-9 place-items-center rounded-xl text-ink-400 transition hover:bg-brand-50 hover:text-brand-700"
                onClick={() => setVisible((current) => !current)}
                type="button"
            >
                {visible ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
            </button>
        </div>
    );
}

export default PasswordField;
