export function formatPriceFromCents(amountMinor: number): string {
    return new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amountMinor / 100);
}

export function centsToEurosString(amountMinor: number): string {
    return new Intl.NumberFormat("de-DE", {
        style: "decimal",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amountMinor / 100);
}

export function eurosInputToCents(input: string): number | null {
    if (!input) return 0;

    // keep digits, separators, minus
    const s = input
        .trim()
        .replace(/\s/g, "")
        .replace(/€/g, "")
        .replace(/[^\d,.\-]/g, "");

    if (!s || s === "-" || s === "," || s === ".") return null;

    // Decide decimal separator by last occurrence of comma/dot
    const lastComma = s.lastIndexOf(",");
    const lastDot = s.lastIndexOf(".");

    let decimalSep: "," | "." | null = null;
    if (lastComma !== -1 || lastDot !== -1) {
        decimalSep = lastComma > lastDot ? "," : ".";
    }

    let normalized = s;

    if (decimalSep) {
        // remove thousands separators (the other symbol) and normalize decimal to "."
        const thousandsSep = decimalSep === "," ? "." : ",";
        normalized = normalized.split(thousandsSep).join("");
        normalized = normalized.replace(decimalSep, ".");
    } else {
        // no separator: treat as whole euros
    }

    // Now enforce a strict numeric pattern: optional minus, digits, optional . + up to 2 decimals
    const m = normalized.match(/^-?\d+(\.\d{0,2})?$/);
    if (!m) return null;

    const negative = normalized.startsWith("-");
    const [eurosPart, decPartRaw = ""] = normalized.replace("-", "").split(".");
    const decPart = (decPartRaw + "00").slice(0, 2); // pad/right-truncate to 2 digits

    const cents = Number(eurosPart) * 100 + Number(decPart);
    return negative ? -cents : cents;
}