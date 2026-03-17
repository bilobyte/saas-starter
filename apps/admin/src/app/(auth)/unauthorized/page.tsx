"use client";

import { logout } from "@/modules/auth/api";

export default function UnauthorizedPage() {
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-4xl font-bold">Unauthorized</h1>
            <p className="text-lg">You are not authorized to access this page.</p>
            {/* Logout */}
            <button className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors" onClick={() => {
                logout();
            }}>Logout</button>
        </div>
    );
}