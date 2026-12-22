// ==========================================
// ERA FIND — SUPABASE CLIENT INITIALIZATION
// ==========================================
//
// Creates ONE Supabase client and exposes it as `window.supabaseClient`.
//
// We wrap the creation in a check so that if config.js failed to load
// (e.g. wrong path), we get a clear error instead of a mysterious crash
// deep inside some other module.
//
// Requires: config.js must be loaded BEFORE this file.
// Requires: Supabase JS library (loaded via CDN in index.html) must be
//           loaded BEFORE this file.

(function () {
    "use strict";

    // ── Check the Supabase library is present ──
    // The library is exposed as `window.supabase` when loaded via CDN.
    // (Yes — same name as the client object will be. Supabase's own
    // naming convention. We're careful to distinguish them below.)
    if (typeof window.supabase === "undefined" ||
        typeof window.supabase.createClient !== "function") {
        console.error(
            "[supabase.js] Supabase JS library is not loaded. " +
            "Check that the <script> tag for @supabase/supabase-js is " +
            "present in index.html and appears BEFORE this file."
        );
        return;
    }

    // ── Check config.js has been loaded ──
    if (typeof window.ERAFIND_CONFIG !== "object" ||
        !window.ERAFIND_CONFIG.SUPABASE_URL ||
        !window.ERAFIND_CONFIG.SUPABASE_ANON_KEY) {
        console.error(
            "[supabase.js] Config is missing or incomplete. " +
            "Check that config.js is loaded before this file and that " +
            "both SUPABASE_URL and SUPABASE_ANON_KEY are filled in."
        );
        return;
    }

    const url = window.ERAFIND_CONFIG.SUPABASE_URL.trim();
    const key = window.ERAFIND_CONFIG.SUPABASE_ANON_KEY.trim();

    // ── Basic sanity check on the URL ──
    // We don't verify the URL is reachable — that's a runtime concern —
    // but we DO catch the common mistakes (paste the wrong thing, etc.).
    if (!url.startsWith("https://") || !url.includes(".supabase.co")) {
        console.error(
            "[supabase.js] SUPABASE_URL doesn't look right. " +
            "Expected something like https://xxxxxxxx.supabase.co, got: " +
            url
        );
        return;
    }

    // Supabase has two key formats in current use:
    //   1. Legacy JWT-style "anon public" keys — start with "eyJ".
    //   2. Newer "publishable" keys — start with "sb_publishable_".
    // Both are functionally equivalent (public, RLS-protected).
    // We accept either; we only reject obvious mistakes.
    const looksLikeJWT = key.startsWith("eyJ");
    const looksLikePublishable = key.startsWith("sb_publishable_");

    if (!looksLikeJWT && !looksLikePublishable) {
        console.error(
            "[supabase.js] SUPABASE_ANON_KEY doesn't look right. " +
            "Expected either an anon JWT (starts with 'eyJ') or a " +
            "publishable key (starts with 'sb_publishable_'). " +
            "Double-check you copied the anon/publishable key, not " +
            "the service_role key."
        );
        return;
    }

    // ── Create the client ──
    // persistSession: keep the user logged in across page reloads.
    // autoRefreshToken: Supabase will refresh the JWT before it expires
    //                   — required for long-lived sessions.
    try {
        window.supabaseClient = window.supabase.createClient(url, key, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
        console.log(
            "[supabase.js] Supabase client initialized successfully.",
            { url: url }
        );
    } catch (error) {
        console.error("[supabase.js] Failed to create Supabase client:", error);
    }
})();
