import { config as loadEnv } from "dotenv";
import path from "node:path";
import {
    createDb,
    createPostgresClient,
    userProfileTable,
} from "../../src";
import { DATABASE_URL } from "../constants";
import { isExecutedDirectly, runSeedAsMain } from "./_utils";

loadEnv({ path: path.resolve(process.cwd(), ".env") });
loadEnv({ path: path.resolve(process.cwd(), "../../apps/api/.env.local"), override: false });

export const SEEDED_ADMIN_EMAIL = "admin@example.com";
export const SEEDED_ADMIN_PASSWORD = "password123";

type SupabaseAdminUser = {
    id: string;
    email?: string;
    app_metadata?: Record<string, unknown>;
    user_metadata?: Record<string, unknown>;
};

function getSupabaseEnv() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseSecretKey) {
        throw new Error(
            "SUPABASE_URL and SUPABASE_SECRET_KEY are required to seed the admin user",
        );
    }

    return { supabaseUrl, supabaseSecretKey };
}

export async function seedAdmin() {
    console.log("Seeding starter admin user...");

    const { supabaseUrl, supabaseSecretKey } = getSupabaseEnv();
    const client = createPostgresClient(DATABASE_URL);
    const db = createDb(client);

    const existingUsers = await listAdminUsers(supabaseUrl, supabaseSecretKey);
    let user = existingUsers.find(
        (candidate) => candidate.email?.toLowerCase() === SEEDED_ADMIN_EMAIL.toLowerCase(),
    );

    if (!user) {
        user = await createAdminUser(supabaseUrl, supabaseSecretKey, {
            email: SEEDED_ADMIN_EMAIL,
            password: SEEDED_ADMIN_PASSWORD,
            email_confirm: true,
            user_metadata: {
                display_name: "Seeded Admin",
            },
            app_metadata: {
                role: "admin",
            },
        });
    } else {
        user = await updateAdminUser(supabaseUrl, supabaseSecretKey, user.id, {
            password: SEEDED_ADMIN_PASSWORD,
            email_confirm: true,
            user_metadata: {
                ...(user.user_metadata ?? {}),
                display_name: "Seeded Admin",
            },
            app_metadata: {
                ...(user.app_metadata ?? {}),
                role: "admin",
            },
        });
    }

    await db
        .insert(userProfileTable)
        .values({
            user_id: user.id,
            email: SEEDED_ADMIN_EMAIL,
            first_name: "Admin",
            last_name: null,
            display_name: "Seeded Admin",
            phone: null,
            avatar_url: null,
        })
        .onConflictDoUpdate({
            target: userProfileTable.user_id,
            set: {
                email: SEEDED_ADMIN_EMAIL,
                first_name: "Admin",
                last_name: null,
                display_name: "Seeded Admin",
                phone: null,
                avatar_url: null,
            },
        });
}

async function listAdminUsers(
    supabaseUrl: string,
    supabaseSecretKey: string,
): Promise<SupabaseAdminUser[]> {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
        headers: getSupabaseHeaders(supabaseSecretKey),
    });
    const payload = await response.json();

    if (!response.ok) {
        throw new Error(payload?.msg ?? payload?.message ?? "Failed to list auth users");
    }

    return payload.users ?? [];
}

async function createAdminUser(
    supabaseUrl: string,
    supabaseSecretKey: string,
    body: Record<string, unknown>,
): Promise<SupabaseAdminUser> {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
        method: "POST",
        headers: {
            ...getSupabaseHeaders(supabaseSecretKey),
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });
    const payload = await response.json();

    if (!response.ok) {
        throw new Error(payload?.msg ?? payload?.message ?? "Failed to create auth user");
    }

    const user = payload.user ?? payload;

    if (!user?.id) {
        throw new Error("Failed to create seeded admin");
    }

    return user;
}

async function updateAdminUser(
    supabaseUrl: string,
    supabaseSecretKey: string,
    userId: string,
    body: Record<string, unknown>,
): Promise<SupabaseAdminUser> {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
        method: "PUT",
        headers: {
            ...getSupabaseHeaders(supabaseSecretKey),
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });
    const payload = await response.json();

    if (!response.ok) {
        throw new Error(payload?.msg ?? payload?.message ?? "Failed to update auth user");
    }

    const user = payload.user ?? payload;

    if (!user?.id) {
        throw new Error("Failed to update seeded admin");
    }

    return user;
}

function getSupabaseHeaders(secret: string) {
    return {
        apikey: secret,
        Authorization: `Bearer ${secret}`,
    };
}

async function main() {
    await runSeedAsMain("seed-admin", seedAdmin);
}

if (isExecutedDirectly(import.meta.url)) {
    void main();
}
