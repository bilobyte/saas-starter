import { ClassValue, clsx } from "clsx";
import z from "zod";

export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

export function isUuid(str: string) {
    return z.uuid().safeParse(str).success;
}