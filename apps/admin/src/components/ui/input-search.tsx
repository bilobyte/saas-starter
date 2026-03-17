"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";

type InputSearchProps = Omit<React.ComponentProps<typeof Input>, "icon">;

function InputSearch({ type = "search", ...props }: InputSearchProps) {
    return <Input type={type} icon="search" {...props} />;
}

export { InputSearch };
