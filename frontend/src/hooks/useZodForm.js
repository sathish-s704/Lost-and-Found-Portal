import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

function useZodForm(schema, options = {}) {
    return useForm({
        ...options,
        resolver: zodResolver(schema)
    });
}

export default useZodForm;
