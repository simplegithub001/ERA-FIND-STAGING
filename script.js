// 🔥 GLOBAL TOAST SYSTEM
window.showToast = function(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    // Force container to body level and make it visible
    if (container.parentElement !== document.body) document.body.appendChild(container);
    container.style.position = "fixed";
    container.style.bottom = "20px";
    container.style.right = "20px";
    container.style.zIndex = "999999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "10px";

    const toast = document.createElement("div");
    toast.style.background = type === "error" ? "#7f1d1d" : (type === "success" ? "#166534" : "#1e293b");
    toast.style.color = "#ffffff";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.boxShadow = "0 4px 6px rgba(0,0,0,0.3)";
    toast.style.fontFamily = "'Inter', sans-serif";
    toast.style.fontSize = "14px";
    toast.style.fontWeight = "500";
    toast.style.border = "1px solid rgba(255,255,255,0.15)";
    toast.style.maxWidth = "320px";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.3s ease";
    toast.textContent = message;

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    });

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
};
window.eraFindPasswordRecoveryActive = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type") === "recovery";
if (window.supabaseClient?.auth) {
    window.supabaseClient.auth.onAuthStateChange(function (event) {
        if (event === "PASSWORD_RECOVERY") window.eraFindPasswordRecoveryActive = true;
    });
}

document.addEventListener("DOMContentLoaded", function () {

    console.log("Era Find is ready.");
        // ==========================================
    // TOAST NOTIFICATION SYSTEM
    // ==========================================
      
         // Safety net: ensure modals are direct children of <body>
    document.querySelectorAll(".modal-overlay").forEach(function (m) {
        if (m.parentElement !== document.body) document.body.appendChild(m);
    });
        // ==========================================
    // STAGE 5.1 — AUTH SCREEN VISIBILITY (TEMPORARY)
    // ==========================================
    //
    // For now, we force the auth screen visible on every page load.
    // Step 6 will replace this with real Supabase auth state detection.
    // This is scaffolding to verify the UI renders — not final behavior.

    const authScreen = document.getElementById("authScreen");
    const authTabLogin = document.getElementById("authTabLogin");
    const authTabSignup = document.getElementById("authTabSignup");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const switchToSignup = document.getElementById("switchToSignup");
    const switchToLogin = document.getElementById("switchToLogin");
    const authError = document.getElementById("authError");
    const authStatus = document.getElementById("authStatus");
    const authTabs = document.querySelector(".auth-tabs");
    const passwordResetRequestForm = document.getElementById("passwordResetRequestForm");
    const passwordRecoveryForm = document.getElementById("passwordRecoveryForm");
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");
    const backToLoginFromReset = document.getElementById("backToLoginFromReset");
    const resetEmailInput = document.getElementById("resetEmail");
    const passwordResetStatus = document.getElementById("passwordResetStatus");

    function showAuthTab(mode) {
        const isLogin = mode === "login";
        authTabLogin.classList.toggle("active", isLogin);
        authTabSignup.classList.toggle("active", !isLogin);
        if (authTabs) authTabs.style.display = "flex";
        loginForm.style.display = isLogin ? "flex" : "none";
        signupForm.style.display = isLogin ? "none" : "flex";
        if (passwordResetRequestForm) passwordResetRequestForm.style.display = "none";
        if (passwordRecoveryForm) passwordRecoveryForm.style.display = "none";
        if (authError) authError.style.display = "none";
        setAuthStatus("");
    }
        // ==========================================
    // STAGE 5.1 — AUTH ACTIONS (SIGNUP, LOGIN, LOGOUT)
    // ==========================================

    // Show or hide the auth error panel.
    function setAuthError(message) {
        if (!authError) return;
        if (!message) {
            authError.style.display = "none";
            authError.textContent = "";
            return;
        }
        authError.textContent = message;
        authError.style.display = "block";
    }

    function setAuthStatus(message) {
        if (!authStatus) return;
        authStatus.textContent = message || "";
        authStatus.style.display = message ? "block" : "none";
    }

    function showPasswordResetRequestForm() {
        if (authTabs) authTabs.style.display = "none";
        if (loginForm) loginForm.style.display = "none";
        if (signupForm) signupForm.style.display = "none";
        if (passwordRecoveryForm) passwordRecoveryForm.style.display = "none";
        if (passwordResetRequestForm) passwordResetRequestForm.style.display = "flex";
        const loginEmailInput = document.getElementById("loginEmail");
        if (resetEmailInput && loginEmailInput) resetEmailInput.value = loginEmailInput.value.trim();
        if (passwordResetStatus) passwordResetStatus.textContent = "";
        if (authError) authError.style.display = "none";
        setAuthStatus("");
        showAuthScreen();
    }

    function showPasswordRecoveryForm() {
        if (authTabs) authTabs.style.display = "none";
        if (loginForm) loginForm.style.display = "none";
        if (signupForm) signupForm.style.display = "none";
        if (passwordResetRequestForm) passwordResetRequestForm.style.display = "none";
        if (passwordRecoveryForm) passwordRecoveryForm.style.display = "flex";
        if (authError) authError.style.display = "none";
        setAuthStatus("");
        showAuthScreen();
    }

    // Set loading state on a submit button.
    function setButtonLoading(button, isLoading, loadingText) {
        if (!button) return;
        if (isLoading) {
            button.dataset.originalText = button.textContent;
            button.textContent = loadingText || "Please wait...";
            button.disabled = true;
        } else {
            button.textContent = button.dataset.originalText || button.textContent;
            button.disabled = false;
        }
    }

    // Hide the auth screen (assumes user is authenticated).
    function hideAuthScreen() {
        if (authScreen) authScreen.classList.add("auth-hidden");
    }

    // Show the auth screen (assumes user is not authenticated).
    function showAuthScreen() {
        if (authScreen) authScreen.classList.remove("auth-hidden");
    }
        // Toggle phone number field based on role selection
    const roleRunnerRadio = document.getElementById("roleRunner");
    const roleCustomerRadio = document.getElementById("roleCustomer");
    const phoneGroup = document.getElementById("phoneGroup");
    
    if (roleRunnerRadio && roleCustomerRadio && phoneGroup) {
        const togglePhone = () => {
            phoneGroup.style.display = roleRunnerRadio.checked ? "block" : "none";
        };
        roleRunnerRadio.addEventListener("change", togglePhone);
        roleCustomerRadio.addEventListener("change", togglePhone);
        togglePhone(); // Run once on page load
    }

    // ── Sign Up ──
    if (signupForm) {
        signupForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            setAuthError(null);

            const nameInput = document.getElementById("signupName");
            const emailInput = document.getElementById("signupEmail");
            const passwordInput = document.getElementById("signupPassword");
            const submitButton = document.getElementById("signupSubmitButton");

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            const roleRadio = signupForm.querySelector('input[name="signupRole"]:checked');
            const role = roleRadio ? roleRadio.value : "customer";
            const phoneInput = document.getElementById("signupPhone");
            const phone = phoneInput ? phoneInput.value.trim() : "";

            if (!name || !email || !password) {
                setAuthError("Please fill in all fields.");
                return;
            }
            if (password.length < 6) {
                setAuthError("Password must be at least 6 characters.");
                return;
            }
            
            // STAGE 7.3: Runners MUST provide a phone number
            if (role === "runner") {
                if (!phone) {
                    setAuthError("Runners must provide a phone number for verification.");
                    return;
                }
                if (phone.length < 9) {
                    setAuthError("Please enter a valid phone number (e.g. 0712345678).");
                    return;
                }
            }

            setButtonLoading(submitButton, true, "Creating account...");

            try {
                const { data, error } = await supabaseClient.auth.signUp({
                    email: email,
                    password: password,
                    options: {
                        data: {
                            name: name,
                            role: role,
                            phone_number: role === "runner" ? phone : null
                        }
                    }
                });

                if (error) {
                    setAuthError(error.message || "Sign up failed. Please try again.");
                    return;
                }

                // Check whether the user needs to confirm their email.
                if (data.user && !data.session) {
                    setAuthError(
                        "Account created! Check your email for a confirmation link before logging in."
                    );
                    return;
                }

                // Success — session exists. (Auto-login, since email confirm
                // is disabled by default on new Supabase projects.)
                console.log("Signup successful:", data.user);
                signupForm.reset();
                setButtonLoading(submitButton, false);
                
                // INSTANTLY UPDATE APP STATE
                await loadAuthenticatedUser(); 
                renderRoleIndicators();
                renderRoleBasedUI();
                renderErrands();
                hideAuthScreen();
                startRealtime();
            } catch (err) {
                console.error("Signup error:", err);
                setAuthError("Something went wrong. Please try again.");
            } finally {
                setButtonLoading(submitButton, false);
            }
        });
    }

    // ── Login ──
    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            setAuthError(null);

            const emailInput = document.getElementById("loginEmail");
            const passwordInput = document.getElementById("loginPassword");
            const submitButton = document.getElementById("loginSubmitButton");

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                setAuthError("Please fill in all fields.");
                return;
            }

            setButtonLoading(submitButton, true, "Logging in...");

            try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (error) {
                    setAuthError(error.message || "Login failed. Check your email and password.");
                    return;
                }

                console.log("Login successful:", data.user);
                loginForm.reset();
                setButtonLoading(submitButton, false);
                
                // INSTANTLY UPDATE APP STATE
                await loadAuthenticatedUser(); 
                renderRoleIndicators();
                renderRoleBasedUI();
                renderErrands();
                hideAuthScreen();
                startRealtime();
            } catch (err) {
                console.error("Login error:", err);
                setAuthError("Something went wrong. Please try again.");
            } finally {
                setButtonLoading(submitButton, false);
            }
        });
    }
        // ── Logout ──
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", async function () {
            const confirmed = window.confirm("Are you sure you want to log out?");
            if (!confirmed) return;

            logoutButton.disabled = true;
            logoutButton.textContent = "Logging out...";

            try {
                const { error } = await supabaseClient.auth.signOut();
                if (error) {
                    console.error("Logout error:", error);
                    window.alert("Could not log out. Please try again.");
                    return;
                }

                console.log("Logged out successfully.");
                currentUser = null; // Clear the local user object
                showAuthScreen();
                showAuthTab("login");
                
                // Reload the page to completely reset the app state.
                // This prevents any stale data from the logged-out user.
                window.location.reload();
                
            } catch (err) {
                console.error("Logout error:", err);
                window.alert("Something went wrong. Please try again.");
            } finally {
                // Always reset the button text, even if an error occurred.
                logoutButton.disabled = false;
                logoutButton.textContent = "Log out";
            }
        });
    }

    if (authTabLogin) {
        authTabLogin.addEventListener("click", function () { showAuthTab("login"); });
    }
    if (authTabSignup) {
        authTabSignup.addEventListener("click", function () { showAuthTab("signup"); });
    }
    if (switchToSignup) {
        switchToSignup.addEventListener("click", function (e) {
            e.preventDefault();
            showAuthTab("signup");
        });
    }
    if (switchToLogin) {
        switchToLogin.addEventListener("click", function (e) {
            e.preventDefault();
            showAuthTab("login");
        });
    }


    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener("click", function (event) {
            event.preventDefault();
            showPasswordResetRequestForm();
        });
    }
    if (backToLoginFromReset) {
        backToLoginFromReset.addEventListener("click", function (event) {
            event.preventDefault();
            showAuthTab("login");
        });
    }

    if (passwordResetRequestForm) {
        passwordResetRequestForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            setAuthError(null);
            setAuthStatus("");
            if (passwordResetStatus) passwordResetStatus.textContent = "";

            const email = resetEmailInput ? resetEmailInput.value.trim() : "";
            const submitButton = document.getElementById("passwordResetRequestButton");
            if (!email) {
                setAuthError("Enter the email address for your account.");
                return;
            }

            setButtonLoading(submitButton, true, "Sending...");
            try {
                const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin + window.location.pathname
                });
                if (error) {
                    console.error("Password reset request failed:", error);
                    setAuthError(error.message || "Could not send a reset link. Please try again.");
                    return;
                }
                if (passwordResetStatus) {
                    passwordResetStatus.textContent = "If an account exists for that address, a reset link has been sent.";
                }
            } catch (error) {
                console.error("Password reset request failed:", error);
                setAuthError("Could not send a reset link. Please try again.");
            } finally {
                setButtonLoading(submitButton, false);
            }
        });
    }

    let passwordRecoveryActive = window.eraFindPasswordRecoveryActive === true;

    supabaseClient.auth.onAuthStateChange(function (event) {
        if (event === "PASSWORD_RECOVERY") {
            passwordRecoveryActive = true;
            window.eraFindPasswordRecoveryActive = true;
            showPasswordRecoveryForm();
        }
    });

    if (passwordRecoveryForm) {
        passwordRecoveryForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            setAuthError(null);
            setAuthStatus("");

            const passwordInput = document.getElementById("newPassword");
            const confirmInput = document.getElementById("confirmNewPassword");
            const submitButton = document.getElementById("passwordRecoveryButton");
            const password = passwordInput ? passwordInput.value : "";
            const confirmPassword = confirmInput ? confirmInput.value : "";

            if (password.length < 6) {
                setAuthError("Use a password with at least 6 characters.");
                return;
            }
            if (password !== confirmPassword) {
                setAuthError("The passwords do not match.");
                return;
            }

            setButtonLoading(submitButton, true, "Updating...");
            try {
                const { error } = await supabaseClient.auth.updateUser({ password: password });
                if (error) {
                    setAuthError(error.message || "Could not update the password. Please try again.");
                    return;
                }

                const { data: { user: recoveryUser } } = await supabaseClient.auth.getUser();
                const recoveryEmail = recoveryUser?.email || "";
                let signOutFailed = false;
                try {
                    const { error: signOutError } = await supabaseClient.auth.signOut();
                    signOutFailed = Boolean(signOutError);
                } catch (signOutError) {
                    console.error("Sign out after password update failed:", signOutError);
                    signOutFailed = true;
                }

                passwordRecoveryActive = false;
                window.eraFindPasswordRecoveryActive = false;
                passwordRecoveryForm.reset();
                showAuthTab("login");
                const loginEmailInput = document.getElementById("loginEmail");
                if (loginEmailInput) loginEmailInput.value = recoveryEmail;
                setAuthStatus(signOutFailed
                    ? "Password updated. Refresh the page, then log in with your new password."
                    : "Password updated. Log in with your new password.");
            } catch (error) {
                console.error("Password update failed:", error);
                setAuthError("Could not update the password. Please try again.");
            } finally {
                setButtonLoading(submitButton, false);
            }
        });
    }


        // ==========================================
    // STAGE 5.1 STEP 6 — REAL AUTHENTICATION
    // ==========================================
    //
    // The fake localStorage user is gone. We now wait for Supabase
    // to tell us who is logged in, then fetch their profile from the
    // database.

    // Shared mutable state for the authenticated user.
    // It starts as null and is populated during the auth check.
    let currentUser = null;

    // Clear out the old fake user from previous stages.
    localStorage.removeItem("eraFindCurrentUser");

    async function loadAuthenticatedUser() {
        try {
            // 1. Ask Supabase if there is an active session.
            const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();

            if (sessionError) throw sessionError;

            if (!session) {
                // No session — user is logged out.
                console.log("No active session. Showing auth screen.");
                showAuthScreen();
                return false;
            }

            // 2. We have a session. Fetch the user's profile from the DB.
            const { data: profile, error: profileError } = await supabaseClient
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (profileError) throw profileError;

            // 3. Populate currentUser
            currentUser = {
                id: profile.id,
                email: profile.email,
                name: profile.name || "User",
                role: profile.role
            };

            console.log("Session restored for:", currentUser.name, "(", currentUser.role, ")");

            // 4. Update the UI and hide the auth screen
            document.getElementById("userWelcomeName").textContent = "Welcome, " + currentUser.name;
            document.getElementById("userAvatar").textContent = currentUser.name.charAt(0).toUpperCase();
            document.getElementById("userRoleLabel").textContent =
                currentUser.role === "runner" ? "Runner account" : "Customer account";

            // Update the role switcher UI (we'll hide it in the next step)
            if (typeof renderRoleIndicators === "function") {
                renderRoleIndicators();
            }

            hideAuthScreen();
            return true;

        } catch (error) {
            console.error("Auth load error:", error);
            showAuthScreen();
            return false;
        }
    }
        // ==========================================
    // STAGE 3.1 — ROLE STATE & SWITCHING
    // ==========================================
    //
    // currentUser.role is either "customer" or "runner".
    // This determines what the user sees and can do.
    //
    // In Stage 5 (auth), the role comes from the server.
    // Here, we let the user toggle it for prototype testing.

    const VALID_ROLES = ["customer", "runner"];

    function persistUser(user) {
        try {
            localStorage.setItem("eraFindCurrentUser", JSON.stringify(user));
        } catch (error) {
            console.error("Could not save user:", error);
        }
    }

    function setUserRole(newRole) {
        if (!VALID_ROLES.includes(newRole)) {
            console.warn("Ignoring invalid role:", newRole);
            return;
        }

        if (currentUser.role === newRole) {
            return; // No-op — already in this role.
        }

        currentUser.role = newRole;
        persistUser(currentUser);
        console.log("Role switched to:", newRole);
                // ==========================================
        // STAGE 3.5 — RESET FILTER ON ROLE CHANGE
        // ==========================================
        //
        // Switching roles should always land the user in a sensible
        // default mode. "Offers" is runner-only; "mine" is customer-only.
        // Without this, switching role could strand the user in a filter
        // that doesn't make sense for their new role.

        if (newRole === "runner") {
            errandFilterMode = "all";   // Runner's "all" → "available errands"
        } else {
            errandFilterMode = "all";   // Customer's "all" → "everything"
        }

        // Paint every role-dependent surface.
        renderRoleIndicators();

        if (typeof window.renderRoleBasedUI === "function") {
            window.renderRoleBasedUI();
        }

        // Errand grid behavior will adapt in Stage 3.3.
        // For now, force a re-render in case a future handler relies on it.
        if (typeof window.renderErrands === "function") {
            window.renderErrands();
        }
    }

        // ==========================================
    // SHARED MUTABLE STATE
    // ==========================================
    //
    // Declared at the very top of the handler so every function below
    // can safely reference these without worrying about temporal-dead-zone
    // (TDZ) ordering. JS `let` variables are hoisted but uninitialized
    // until their `let` line runs — placing them here eliminates that risk.

    // Which errand is currently open in the details modal.
    let activeErrandId = null;
    // Which errands the grid shows: "all" or "mine".
    let errandFilterMode = "all";
        // ==========================================
    // STAGE 3.4 — OFFER MODAL STATE
    // ==========================================
    //
    // Tracks which errand the offer modal is currently targeting.
    // Set on open, cleared on close. The submit handler reads this.

    let offerTargetErrandId = null;
        // ==========================================
    // STAGE 4.2 — CHAT MODAL STATE
    // ==========================================
    //
    // Tracks which errand's chat is currently open. Cleared on close.

    let chatTargetErrandId = null;
        // ==========================================
    // STAGE 4.4 — RATE MODAL STATE
    // ==========================================
    //
    // Tracks which errand is being rated and which star (1..5) is
    // currently selected. Cleared on close.

    let rateTargetErrandId = null;
    let rateSelectedStars = 0;
        // ==========================================
    // ROLE-BASED UI ELEMENT REFERENCES
    // ==========================================
    //
    // Declared at the top (like activeErrandId and errandFilterMode above)
    // so that renderRoleBasedUI — which is called very early on page load —
    // can reference them without a temporal-dead-zone error.

    const welcomeTag = document.getElementById("welcomeTag");
    const welcomeHeadline = document.getElementById("welcomeHeadline");
    const welcomeSubtext = document.getElementById("welcomeSubtext");
    const exploreErrandsNav = document.getElementById("exploreErrandsNav");
    const myOffersNav = document.getElementById("myOffersNav");
        // Stage 3.6 — offers-received section in the details modal.
    const detailsOffersSection = document.getElementById("detailsOffersSection");
    const detailsOffersHeading = document.getElementById("detailsOffersHeading");
    const detailsOffersList = document.getElementById("detailsOffersList");
        // Stage 4.2 — chat modal elements.
    const chatModal = document.getElementById("chatModal");
    const closeChatModalButton = document.getElementById("closeChatModal");
    const chatThread = document.getElementById("chatThread");
    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const chatModalTitle = document.getElementById("chatModalTitle");
    const chatModalSubtitle = document.getElementById("chatModalSubtitle");
        // Stage 4.4 — rating modal elements.
    const rateModal = document.getElementById("rateModal");
        // Stage 7.2 — Report Modal
    const reportModal = document.getElementById("reportModal");
    const closeReportModalButton = document.getElementById("closeReportModal");
    const reportForm = document.getElementById("reportForm");
    let reportTargetErrand = null; // Stores the errand being reported
    const closeRateModalButton = document.getElementById("closeRateModal");
    const rateForm = document.getElementById("rateForm");
    const rateText = document.getElementById("rateText");
    const starRating = document.getElementById("starRating");
    const starRatingHint = document.getElementById("starRatingHint");
    const detailsRatingSection = document.getElementById("detailsRatingSection");
    const detailsRatingDisplay = document.getElementById("detailsRatingDisplay");
        // ==========================================
    // STAGE 2.11 — MODAL MODE STATE
    // ==========================================
    //
    // The errand modal serves TWO modes:
    //   "create" — post a brand-new errand
    //   "edit"   — update an existing errand (id is stored below)
    //
    // The submit handler branches on `errandModalMode`.
    // The modal title, subtitle, and submit button text also adapt.

    let errandModalMode = "create";
    let errandBeingEditedId = null;

    // References to mode-dependent DOM elements.
    // (Looked up once at startup — they never change.)
    const errandModalTitle = document.getElementById("errandModalTitle");
    const errandModalSubtitle = document.getElementById("errandModalSubtitle");
    const errandSubmitButton = document.getElementById("errandSubmitButton");

    // POST AN ERRAND MODAL
    const errandModal = document.getElementById("errandModal");


    const openErrandNav = document.getElementById("openErrandNav");
    const closeErrandModal = document.getElementById("closeErrandModal");

    // ==========================================
    // MODAL OPEN HELPERS (Stage 2.11 refactor)
    // ==========================================

    // Reset the form and switch the modal into "create" mode.
    function openErrandModalInCreateMode() {
        errandModalMode = "create";
        errandBeingEditedId = null;

        errandForm.reset();
        
        // Ensure all fields are visible (in case the last action was category-specific)
        const titleGroup = document.getElementById("errandTitleGroup");
        const categoryGroup = document.getElementById("errandCategoryGroup");
        if (titleGroup) titleGroup.style.display = "";
        if (categoryGroup) categoryGroup.style.display = "";

        if (errandModalTitle) {
            errandModalTitle.textContent = "Post an Errand";
        }
        if (errandModalSubtitle) {
            errandModalSubtitle.textContent = "Tell your neighbourhood what you need done.";
        }
        if (errandSubmitButton) {
            errandSubmitButton.textContent = "Publish Errand";
        }

        errandModal.classList.add("active");
    }

    // NEW: Open modal specifically from a category card
    function openErrandModalWithCategory(category) {
        openErrandModalInCreateMode(); // Sets up the base state first

        // Hide the Title and Category fields
        const titleGroup = document.getElementById("errandTitleGroup");
        const categoryGroup = document.getElementById("errandCategoryGroup");
        
        if (titleGroup) titleGroup.style.display = "none";
        if (categoryGroup) categoryGroup.style.display = "none";

        // Set the inputs to the chosen category
        document.getElementById("errandTitle").value = category + " Request";
        document.getElementById("errandCategory").value = category;

        if (errandModalTitle) {
            errandModalTitle.textContent = "Request " + category;
        }
        if (errandModalSubtitle) {
            errandModalSubtitle.textContent = "Provide the details below and we'll connect you with a runner.";
        }
    }

    // Open the modal in "edit" mode, pre-filled with an existing errand.
    function openErrandModalInEditMode(errand) {
        if (!errand) return;

        errandModalMode = "edit";
        errandBeingEditedId = errand.id;

        document.getElementById("errandTitle").value = errand.title || "";
        document.getElementById("errandCategory").value = errand.category || "";
        document.getElementById("errandDescription").value = errand.description || "";
        document.getElementById("errandLocation").value = errand.location || "";
        document.getElementById("errandFee").value = errand.fee || "";

        if (errandModalTitle) {
            errandModalTitle.textContent = "Edit Errand";
        }
        if (errandModalSubtitle) {
            errandModalSubtitle.textContent = "Update the details below.";
        }
        if (errandSubmitButton) {
            errandSubmitButton.textContent = "Save Changes";
        }

        errandModal.classList.add("active");
    }

    // ==========================================
    // STAGE 3.2 — ROLE-BASED WELCOME BUTTON
    // ==========================================
    //
    // The primary hero button means different things by role:
    //   customer → "Post an Errand" (opens modal in create mode)
    //   runner   → "Browse errands" (scrolls to grid — Stage 3.3 will
    //              upgrade this to a real "Explore" page)
    //
    // One button, one handler, branching on role. Same pattern as
    // Stage 2.11's modal-in-two-modes.

    const welcomePrimaryButton = document.getElementById("welcomePrimaryButton");

    if (welcomePrimaryButton) {
        welcomePrimaryButton.addEventListener("click", function () {
            if (currentUser.role === "customer") {
                openErrandModalInCreateMode();
            } else {
                // Runner logic: scroll to the Explore Errands section
                errandFilterMode = "all";
                if (exploreErrandsNav) setActiveNavLink(exploreErrandsNav);
                if (typeof renderErrands === "function") renderErrands();
                if (errandGrid && typeof errandGrid.scrollIntoView === "function") {
                    errandGrid.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        });
    }
    // Open modal from sidebar navigation
    if (openErrandNav) {
        openErrandNav.addEventListener("click", function (event) {
            event.preventDefault();
            openErrandModalInCreateMode();
        });
    }

    // Close modal
    if (closeErrandModal) {
        closeErrandModal.addEventListener("click", function () {
            errandModal.classList.remove("active");
            // Reset the mode so the next time it opens, it's a "Create" form
            setTimeout(() => {
                errandModalMode = "create";
                errandBeingEditedId = null;
                if (errandModalTitle) errandModalTitle.textContent = "Post an Errand";
                if (errandModalSubtitle) errandModalSubtitle.textContent = "Tell your neighbourhood what you need done.";
                if (errandSubmitButton) errandSubmitButton.textContent = "Publish Errand";
            }, 300); // Wait for the close animation to finish
        });
    }

    // Close modal when clicking outside the form
    if (errandModal) {
        errandModal.addEventListener("click", function (event) {
            if (event.target === errandModal) {
                errandModal.classList.remove("active");
            }
        });
    }

    // Close modal with Escape key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && errandModal) {
            errandModal.classList.remove("active");
        }
    });
        // ERRAND FORM SUBMISSION
    const errandForm = document.getElementById("errandForm");
    const novaDraftControls = document.getElementById("novaDraftControls");
    const draftWithNovaButton = document.getElementById("draftWithNovaButton");
    const novaDraftStatus = document.getElementById("novaDraftStatus");
    const localNovaOrigins = ["localhost", "127.0.0.1", "::1"];
    const canUseLocalNova = localNovaOrigins.includes(window.location.hostname);
    const canUseHostedNova = Boolean(
        window.location.protocol === "https:" &&
        window.supabaseClient &&
        window.supabaseClient.functions &&
        typeof window.supabaseClient.functions.invoke === "function"
    );

    if (novaDraftControls && draftWithNovaButton) {
        if (canUseLocalNova || canUseHostedNova) {
            novaDraftControls.hidden = false;
            draftWithNovaButton.addEventListener("click", async function () {
                const titleField = document.getElementById("errandTitle");
                const categoryField = document.getElementById("errandCategory");
                const descriptionField = document.getElementById("errandDescription");
                const description = descriptionField.value.trim();

                if (!description) {
                    novaDraftStatus.textContent = "Describe the errand first, then ask Nova to draft it.";
                    descriptionField.focus();
                    return;
                }

                const originalLabel = draftWithNovaButton.textContent;
                draftWithNovaButton.disabled = true;
                draftWithNovaButton.textContent = "Drafting...";
                novaDraftStatus.textContent = "Nova is preparing a draft. Review it before publishing.";

                try {
                    let draft;
                    if (canUseLocalNova) {
                        const prompt = [
                            "Improve this Era Find errand draft and return only a JSON object with string fields title, category, and description.",
                            "Use one category exactly from: Shopping, Pickup & Delivery, Documents, Queue Assistance, Household, Other.",
                            "Keep the title at or below 80 characters and the description at or below 500 characters.",
                            "Preserve only facts supplied by the user. Do not invent a location, fee, schedule, promises, or extra details.",
                            "The output is a draft for the user to review, not an instruction to publish.",
                            "Current title: " + (titleField.value.trim() || "(empty)"),
                            "Current category: " + (categoryField.value || "(not selected)"),
                            "User description: " + description
                        ].join("\n\n");

                        const response = await fetch("http://127.0.0.1:3000/v1/chat", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ model: "openai/gpt-oss-20b", prompt: prompt }),
                            signal: AbortSignal.timeout(30000)
                        });
                        const payload = await response.json();
                        if (!response.ok || typeof payload.reply !== "string") {
                            throw new Error("Nova could not draft this errand.");
                        }

                        const fencedJson = payload.reply.match(/^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i);
                        draft = JSON.parse(fencedJson ? fencedJson[1] : payload.reply);
                    } else {
                        const { data, error } = await window.supabaseClient.functions.invoke("nova-draft-errand", {
                            body: {
                                title: titleField.value.trim(),
                                category: categoryField.value,
                                description: description
                            }
                        });
                        if (error) throw error;
                        draft = data && data.draft;
                    }

                    const allowedCategories = ["Shopping", "Pickup & Delivery", "Documents", "Queue Assistance", "Household", "Other"];
                    if (typeof draft.title !== "string" || !draft.title.trim() || draft.title.trim().length > 80 ||
                        typeof draft.description !== "string" || !draft.description.trim() || draft.description.trim().length > 500 ||
                        !allowedCategories.includes(draft.category)) {
                        throw new Error("Nova returned a draft that does not fit the errand form.");
                    }

                    titleField.value = draft.title.trim();
                    categoryField.value = draft.category;
                    descriptionField.value = draft.description.trim();
                    novaDraftStatus.textContent = "Draft ready. Review the title, category, description, location, and fee before publishing.";
                } catch (error) {
                    novaDraftStatus.textContent = error.name === "TimeoutError"
                        ? "Nova took too long to respond. Your existing draft is unchanged."
                        : "Nova could not draft this errand. Your existing draft is unchanged.";
                    console.error("[Nova draft] Request failed:", error.name || "Error");
                } finally {
                    draftWithNovaButton.disabled = false;
                    draftWithNovaButton.textContent = originalLabel;
                }
            });
        } else {
            novaDraftControls.remove();
        }
    }

        if (errandForm) {
        errandForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            // Gather form data
            const title = document.getElementById("errandTitle").value.trim();
            const category = document.getElementById("errandCategory").value;
            const description = document.getElementById("errandDescription").value.trim();
            const location = document.getElementById("errandLocation").value.trim();
            const fee = Number(document.getElementById("errandFee").value);

            if (errandModalMode === "edit") {
                // ── UPDATE PATH ──
                if (errandBeingEditedId == null) {
                    window.alert("Something went wrong. Please reopen the errand and try again.");
                    return;
                }

                const { data, error } = await supabaseClient
                    .from('errands')
                    .update({
                        title: title,
                        category: category,
                        description: description,
                        location: location,
                        fee: fee,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', Number(errandBeingEditedId)) 
                    .select(); 

                if (error) {
                    window.alert("Unable to save your changes: " + error.message);
                    console.error("Edit save error:", error);
                    return;
                }

                if (!data || data.length === 0) {
                    window.alert("This errand no longer exists in the database.");
                    return;
                }

                errandForm.reset();
                errandModal.classList.remove("active");
                errandModalMode = "create";
                errandBeingEditedId = null;
                renderErrands();
                window.alert("Errand updated.");
                return;
            }
            const { data: { user }, error: authError } =
    await supabaseClient.auth.getUser();

console.table({
    authenticatedUserId: user?.id,
    currentUserId: currentUser?.id,
    idsMatch: user?.id === currentUser?.id,
    currentUserRole: currentUser?.role,
    authError: authError?.message || "None"
});

            // ── INSERT PATH ──
            const { error } = await supabaseClient
                .from('errands')
                .insert({
                    owner_id: currentUser.id,
                    title: title,
                    category: category,
                    description: description,
                    location: location,
                    fee: fee,
                    status: "Open"
                });

            if (error) {
                window.alert("Unable to publish errand: " + error.message);
                console.error("Publish error:", error);
                return;
            }

            window.alert("Success! Your errand has been published.");
            errandForm.reset();
            errandModal.classList.remove("active");
            renderErrands();
        }); // <--- CLOSES THE addEventListener
    } // <--- CLOSES THE if (errandForm)


        // ==========================================
    // STAGE 2.7 — DYNAMIC ERRAND DISPLAY
    // ==========================================

    const errandGrid = document.getElementById("errandGrid");

    // Escape user-entered text before injecting into HTML.
    // Prevents a published errand title from breaking the layout
    // or injecting markup (basic XSS protection for the prototype).
    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = value == null ? "" : String(value);
        return div.innerHTML;
    }

    // Build a single errand card element from a stored errand object.
    function createErrandCard(errand) {
        const card = document.createElement("div");
        card.className = "errand-card";

        const statusText = errand.status || "Open";
        const statusClass = "status-" + statusText.toLowerCase();

        card.innerHTML = `
            <div class="errand-top">
                <span class="errand-category">${escapeHtml(errand.category || "OTHER").toUpperCase()}</span>
                <span class="errand-status ${statusClass}">${escapeHtml(statusText)}</span>
            </div>

            <h3>${escapeHtml(errand.title)}</h3>

            <p>${escapeHtml(errand.description)}</p>

            <div class="errand-location">
                ⌖ ${escapeHtml(errand.location)}
            </div>

            <div class="errand-bottom">
                <div>
                    <small>Proposed fee</small>
                    <strong>KSh ${Number(errand.fee).toLocaleString()}</strong>
                </div>

                ${currentUser.role === "runner" 
                    ? errand.has_claimed
                        ? `<button type="button" class="offer-button" disabled style="background:#e2e8f0; color:#94a3b8; cursor:not-allowed;">Pending Approval</button>`
                        : `<div style="display: flex; gap: 8px;">
                            <button type="button" class="offer-button claim-button">Claim for KSh ${Number(errand.fee).toLocaleString()}</button>
                            <button type="button" class="offer-button" style="background: white; border: 1px solid var(--border);">Make an offer</button>
                           </div>`
                    : ``}
            </div>
        `;
        // Card click → open details modal.
        // Explicitly ignore clicks on the offer button and the offer button's
        // ancestors so that clicking "Make an offer" does NOT open details.
                card.addEventListener("click", async function (event) {
            
// 1. Check if the Claim button was clicked
const claimBtn = event.target.closest(".claim-button");

if (claimBtn) {
    event.stopPropagation();

    if (errand.has_claimed) return;

    const confirmed = window.confirm(
        "Claim this errand for the proposed fee of KSh " +
        Number(errand.fee).toLocaleString() + "?"
    );

    if (!confirmed) return;

    claimBtn.disabled = true;
    claimBtn.textContent = "Claiming...";

    // Insert the claim into Supabase
    const { error } = await supabaseClient
        .from('offers')
        .insert({
            errand_id: Number(errand.id),
            runner_id: currentUser.id,
            amount: Number(errand.fee),
            message: "I have claimed this errand for the proposed fee.",
            status: "pending"
        });

    if (error) {
        showToast(
            "Unable to claim errand: " + error.message,
            "error"
        );

        claimBtn.disabled = false;
        claimBtn.textContent =
            "Claim for KSh " + Number(errand.fee).toLocaleString();

    } else {
        showToast(
            "Errand claimed! Waiting for customer approval.",
            "success"
        );

        // Refresh only after the database insert succeeds.
        await renderErrands();
    }

    return;
}

            // 2. Check if the Make an Offer button was clicked
            const offerBtn = event.target.closest(".offer-button:not(.claim-button)");
            if (offerBtn) {
                event.stopPropagation();
                if (errand.has_claimed) return; // Safety guard
                
                openOfferModal(errand);
                return;
            }

            // 3. Otherwise, open the details modal
            openErrandDetails(errand);
        });


        return card;
    }

    // Render the empty-state message inside the grid.
    // Message depends on ROLE first, then filter mode.
    function renderEmptyStateForMode() {
        const isRunner = currentUser.role === "runner";
        const isMine = errandFilterMode === "mine";
        const isOffers = errandFilterMode === "offers";

        let heading;
        let subtext;

        if (isOffers) {
            // Runner's "My Offers" view — no offers submitted yet.
            heading = "You haven't made any offers yet.";
            subtext = "Browse available errands and make an offer to get started.";
        } else if (isRunner) {
            // Runner's "Explore errands" — no work available.
            heading = "No available errands right now.";
            subtext = "Check back soon — new errands are posted all the time.";
        } else if (isMine) {
            // Customer viewing their own posted errands.
            heading = "You haven't posted any errands yet.";
            subtext = "When you post an errand, it will appear here.";
        } else {
            // Customer viewing everything.
            heading = "No errands published yet.";
            subtext = "Be the first to post an errand in your neighbourhood.";
        }

        errandGrid.innerHTML = `
            <div class="errand-empty-state">
                <strong>${heading}</strong>
                <p>${subtext}</p>
            </div>
        `;
    }

    
    async function renderErrands() {
        if (!errandGrid) return;
        if (!currentUser) return; // Guard: User is not loaded yet

        // Show a temporary loading message
        errandGrid.innerHTML = `<div class="errand-empty-state"><strong>Loading...</strong></div>`;
                // ==========================================
        // STAGE 3.5 — OFFERS MODE BRANCH
        // ==========================================
        //
        // When the runner is in "My Offers" mode, the grid shows
        // offers, not errands. Delegate to renderRunnerOffers() and
        // return early — the rest of renderErrands() is errand-specific.

        if (errandFilterMode === "offers") {
            renderRunnerOffers();
            return;
        }

        let errands = [];

        try {
            // Fetch all errands from the database
            const { data, error } = await supabaseClient
                .from('errands')
                .select('*');

            if (error) throw error;

errands = data || [];

            
        } catch (error) {
            console.error("Could not fetch errands:", error);
            errandGrid.innerHTML = `<div class="errand-empty-state"><strong>Error loading errands.</strong><p>Please check your connection and refresh.</p></div>`;
            return;
        }

        // ==========================================
               // ==========================================
        // ROLE-AWARE VISIBILITY
        // ==========================================
        // Note: The database uses snake_case (owner_id), but our JS uses camelCase (ownerId)
        
        if (currentUser.role === "runner") {
            errands = errands.filter(
                (errand) =>
                    errand.status === "Open" &&
                    errand.owner_id !== currentUser.id
            );
        } else {
            // Customer filters
            if (errandFilterMode === "mine") {
                errands = errands.filter((errand) => errand.owner_id === currentUser.id);
            }
        }

        errandGrid.innerHTML = "";

        if (errands.length === 0) {
            renderEmptyStateForMode();
            return;
        }

        // If we are a runner, fetch our own offers to see which errands we've already claimed
        if (currentUser.role === "runner") {
            const { data: myOffers } = await supabaseClient
                .from('offers')
                .select('errand_id')
                .eq('runner_id', currentUser.id)
                .eq('status', 'pending'); 
                
            if (myOffers) {
                const claimedErrandIds = myOffers.map(o => o.errand_id);
                errands.forEach(errand => {
                    errand.has_claimed = claimedErrandIds.includes(errand.id);
                });
            }
        }

        // Show newest first.
        errands
            .sort((a, b) => (b.id || 0) - (a.id || 0))
            .forEach((errand) => {
                errandGrid.appendChild(createErrandCard(errand));
            });
    }

    // Initial render on page load.
    renderErrands();

    // Expose for the form-submit handler to call after saving.
    // (We'll call this from within the submit handler next.)
    window.renderErrands = renderErrands;
        // ==========================================
    // STAGE 2.8 — ERRAND DETAILS MODAL
    // ==========================================

    const errandDetailsModal = document.getElementById("errandDetailsModal");
    const closeDetailsModal = document.getElementById("closeDetailsModal");
    const detailsCancelButton = document.getElementById("detailsCancelButton");

    const detailsCategoryTag = document.getElementById("detailsCategoryTag");
    const detailsTitle = document.getElementById("detailsTitle");
    const detailsMeta = document.getElementById("detailsMeta");
    const detailsDescription = document.getElementById("detailsDescription");
    const detailsLocation = document.getElementById("detailsLocation");
    const detailsFee = document.getElementById("detailsFee");
    const detailsStatus = document.getElementById("detailsStatus");

    // Format a timestamp into a friendly relative string.
    function formatRelativeTime(isoString) {
        if (!isoString) return "Posted recently";

        const then = new Date(isoString).getTime();
        if (Number.isNaN(then)) return "Posted recently";

        const diffMs = Date.now() - then;
        const minutes = Math.floor(diffMs / 60000);

        if (minutes < 1) return "Posted just now";
        if (minutes < 60) return `Posted ${minutes} min ago`;

        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `Posted ${hours} hr ago`;

        const days = Math.floor(hours / 24);
        if (days === 1) return "Posted yesterday";
        if (days < 7) return `Posted ${days} days ago`;

        return "Posted on " + new Date(isoString).toLocaleDateString();
    }

    // Open the details modal for a specific errand object.
    async function openErrandDetails(errand) {
        if (!errandDetailsModal || !errand) return;

        // 1. Fetch the LATEST errand data from Supabase (so status is always accurate)
        const { data: freshErrand } = await supabaseClient
            .from('errands')
            .select('*')
            .eq('id', Number(errand.id))
            .single();

        if (freshErrand) {
            errand = freshErrand;
        }

        activeErrandId = errand.id;

        detailsCategoryTag.textContent = (errand.category || "ERRAND").toUpperCase();
        detailsTitle.textContent = errand.title || "(Untitled errand)";
        detailsMeta.textContent = formatRelativeTime(errand.created_at);
        detailsDescription.textContent = errand.description || "No description provided.";
        detailsLocation.textContent = errand.location || "Location not specified";
        detailsFee.textContent = "KSh " + Number(errand.fee || 0).toLocaleString();
        const detailsStatusText = errand.status || "Open";
        detailsStatus.textContent = detailsStatusText;
        // Apply status-specific class for color, clearing any old one first.
        detailsStatus.className = "errand-status status-" + detailsStatusText.toLowerCase();

        // Stage 3.6: populate the offers-received section (if applicable).
        // This function safely no-ops for non-owners / non-customers /
        // missing offers, and reveals the section only when warranted.
        if (typeof renderOffersForErrand === "function") {
            renderOffersForErrand(errand);
        }

        // Stage 4.2 (+ 4.3 follow-up): reveal the "Message runner"
        // button when this is the owner's view of an Assigned OR
        // Completed errand. Chat remains accessible after completion
        // for follow-ups and (Stage 7) dispute resolution.
        const detailsMessageButton = document.getElementById("detailsMessageButton");
        if (detailsMessageButton) {
            const canMessage =
                (errand.status === "Assigned" || errand.status === "Completed") &&
                errand.owner_id === currentUser.id;
            detailsMessageButton.style.display = canMessage ? "" : "none";
        }
                // Stage 7.2 — Show Report button for BOTH customer and runner
        const detailsReportButton = document.getElementById("detailsReportButton");
        if (detailsReportButton) {
            // Only allow reporting while the errand is actively Assigned
            const isAssigned = (errand.status === "Assigned");
            
            const isInvolved = (errand.owner_id === currentUser.id) || (errand.assigned_runner_id === currentUser.id);
            
            detailsReportButton.style.display = (isAssigned && isInvolved) ? "" : "none";
        }
                // Stage 7: Fetch assigned runner's verification status
        const detailsTrustSection = document.getElementById("detailsTrustSection");
        const detailsTrustBadge = document.getElementById("detailsTrustBadge");
        
        if (detailsTrustSection && detailsTrustBadge) {
            if ((errand.status === "Assigned" || errand.status === "Completed") && errand.assigned_runner_id) {
                const { data: runnerProfile } = await supabaseClient
                    .from('public_profiles')
                    .select('name, is_verified')
                    .eq('id', errand.assigned_runner_id)
                    .single();

                if (runnerProfile) {
                    detailsTrustSection.style.display = "";
                    if (runnerProfile.is_verified) {
                        detailsTrustBadge.innerHTML = `
                            <span class="trust-badge verified">Verified Runner (${escapeHtml(runnerProfile.name)})</span>
                        `;
                    } else {
                        detailsTrustBadge.innerHTML = `
                            <span class="trust-badge unverified-warning">Unverified Runner (${escapeHtml(runnerProfile.name)})</span>
                        `;
                    }
                }
            } else {
                detailsTrustSection.style.display = "none";
            }
        }


        // Stage 4.4: reveal "Rate runner" button for the customer,
        // only on Completed errands that haven't been reviewed yet.
        const detailsRateButton = document.getElementById("detailsRateButton");
        if (detailsRateButton) {
            const { data: existingReviews } = await supabaseClient
                .from('reviews')
                .select('id')
                .eq('errand_id', errand.id);
                
            const alreadyReviewed = existingReviews && existingReviews.length > 0;
            
            const canRate =
                errand.status === "Completed" &&
                errand.owner_id === currentUser.id &&
                !alreadyReviewed;
            detailsRateButton.style.display = canRate ? "" : "none";
        }

        // Stage 4.4: render the submitted rating (if any) in the body.
        if (typeof renderRatingForErrand === "function") {
            renderRatingForErrand(errand);
        }

        // Stage 6.5 TWEAK: Hide Edit button if not the owner OR if not Open
        const detailsEditButton = document.getElementById("detailsEditButton");
        if (detailsEditButton) {
            const canEdit = (errand.owner_id === currentUser.id) && (errand.status === "Open");
            detailsEditButton.style.display = canEdit ? "" : "none";
        }
                // Stage 8: Payment Logic
        const detailsPayButton = document.getElementById("detailsPayButton");
        const detailsPaymentSection = document.getElementById("detailsPaymentSection");
        const detailsPaymentBadge = document.getElementById("detailsPaymentBadge");

        if (detailsPayButton && detailsPaymentSection && detailsPaymentBadge) {
            detailsPaymentSection.style.display = "none";
            detailsPayButton.style.display = "none";

            // Check if a payment record exists for this errand
            // Use maybeSingle() so it doesn't throw a 406 error when no payment exists yet
            const { data: payment } = await supabaseClient
                .from('payments')
                .select('*')
                .eq('errand_id', Number(errand.id))
                .maybeSingle();

            if (errand.status === "Completed" && errand.owner_id === currentUser.id) {
                if (payment && payment.status === "paid_direct") {
                    // Already paid
                    detailsPaymentSection.style.display = "";
                    detailsPaymentBadge.innerHTML = `
                        <span class="trust-badge verified">✓ Paid (Ref: ${escapeHtml(payment.mpesa_ref)})</span>
                    `;
                } else {
                    // Not yet paid — show the pay button
                    detailsPayButton.style.display = "";
                }
            }
        }

                // Stage 7.6: Hide the Delete button unless owner AND status is Open.
        // Mirrors the edit-button gate.
        {
            const delBtn = document.getElementById("detailsDeleteButton");
            if (delBtn) {
                const canDelete = (errand.owner_id === currentUser.id) && (errand.status === "Open");
                delBtn.style.display = canDelete ? "" : "none";
            }
        }


        // Stage 7.4: Show who posted the errand (if it's not you)
        const detailsPosterSection = document.getElementById("detailsPosterSection");
        const detailsPosterName = document.getElementById("detailsPosterName");
        
        if (detailsPosterSection && detailsPosterName) {
            if (errand.owner_id !== currentUser.id) {
                // Fetch the customer's name
                const { data: posterProfile } = await supabaseClient
                    .from('public_profiles')
                    .select('name')
                    .eq('id', errand.owner_id)
                    .single();
                    
                if (posterProfile && posterProfile.name) {
                    detailsPosterName.textContent = posterProfile.name;
                    detailsPosterSection.style.display = "";
                } else {
                    detailsPosterName.textContent = "Unknown Customer";
                    detailsPosterSection.style.display = "";
                }
            } else {
                detailsPosterSection.style.display = "none";
            }
        }

        errandDetailsModal.classList.add("active");
    }

    // Close the details modal.
        function closeErrandDetails() {
        if (errandDetailsModal) {
            errandDetailsModal.classList.remove("active");
        }
        activeErrandId = null;

        // Stage 3.6: clear the offers section so a stale render
        // can never linger on a future open.
        if (detailsOffersSection) {
            detailsOffersSection.style.display = "none";
        }
        if (detailsOffersList) {
            detailsOffersList.innerHTML = "";
        }
    }

    if (closeDetailsModal) {
        closeDetailsModal.addEventListener("click", closeErrandDetails);
    }

    if (detailsCancelButton) {
        detailsCancelButton.addEventListener("click", closeErrandDetails);
    }

    if (errandDetailsModal) {
        errandDetailsModal.addEventListener("click", function (event) {
            if (event.target === errandDetailsModal) {
                closeErrandDetails();
            }
        });
    }

    // Escape closes the details modal too.
    // (The existing keydown handler only closes the Post modal.)
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeErrandDetails();
        }
    });
            // ==========================================
    // STAGE 2.9 — DELETE AN ERRAND
    // ==========================================

    // Small helper: read the current errands array safely.
    function readStoredErrands() {
        try {
            const stored = JSON.parse(localStorage.getItem("eraFindErrands"));
            return Array.isArray(stored) ? stored : [];
        } catch (error) {
            console.error("Could not read errands:", error);
            return [];
        }
    }

    // Remove an errand by id and persist the change.
        async function deleteErrandById(id) {
        try {
            const { error } = await supabaseClient
                .from('errands')
                .delete()
                .eq('id', Number(id)); // <--- FORCE NUMBER
            
            if (error) throw error;
            return true;
        } catch (error) {
            console.error("Could not save after delete:", error);
            return false;
        }
    }

       const detailsDeleteButton = document.getElementById("detailsDeleteButton");

    if (detailsDeleteButton) {
        detailsDeleteButton.addEventListener("click", async function () {
            if (activeErrandId == null) return;

            const confirmed = window.confirm(
                "Delete this errand?\n\nThis cannot be undone."
            );

            if (!confirmed) return;

            const success = await deleteErrandById(activeErrandId);
            
            if (success) {
                closeErrandDetails();
                activeErrandId = null;
                renderErrands();
            } else {
                window.alert("Could not delete this errand. Please try again.");
            }
        });
    }
        // ==========================================
    // STAGE 4.2 — MESSAGE RUNNER BUTTON IN DETAILS MODAL
    // ==========================================

    const detailsMessageButton = document.getElementById("detailsMessageButton");

    if (detailsMessageButton) {
        detailsMessageButton.addEventListener("click", function () {
            if (activeErrandId == null) return;

            const errandId = activeErrandId;
            closeErrandDetails();
            openChatModal(errandId);
        });
    }
        // ==========================================
    // STAGE 4.4 — RATE RUNNER BUTTON IN DETAILS MODAL
    // ==========================================

    const detailsRateButton = document.getElementById("detailsRateButton");

    if (detailsRateButton) {
        detailsRateButton.addEventListener("click", function () {
            if (activeErrandId == null) return;

            const errandId = activeErrandId;
            closeErrandDetails();
            openRateModal(errandId);
        });
    }
        // ==========================================
    // STAGE 8 — PAYMENT MODAL OPEN / CLOSE / SUBMIT
    // ==========================================
    //
    // Flow:
    //   1. Customer clicks "Pay via M-Pesa" in the details modal.
    //   2. We fetch the assigned runner's name + errand fee, populate the
    //      payment modal context, and show it.
    //   3. Customer enters the M-Pesa code from their SMS and submits.
    //   4. We insert a row into `payments` with status "paid_direct".
    //   5. Re-open details so the "Paid" badge appears.

    const paymentModal = document.getElementById("paymentModal");
    const closePaymentModalButton = document.getElementById("closePaymentModal");
    const paymentForm = document.getElementById("paymentForm");
        const paymentRunnerName = document.getElementById("paymentRunnerName");
    const paymentAmount = document.getElementById("paymentAmount");

    let paymentTargetErrand = null; // { id, runner_id, fee, runnerName }

    // ── Open ──
    // Called from the details modal's "Pay via M-Pesa" button.
    async function openPaymentModal(errandId) {
        console.log("📂 [PAY] openPaymentModal called with errandId =", errandId);
        console.log("📂 [PAY] paymentModal element =", paymentModal);

        if (!paymentModal || errandId == null) {
            console.warn("⚠ [PAY] Early return: paymentModal =", paymentModal, "errandId =", errandId);
            return;
        }

        // Fetch fresh errand data so fee / runner_id are current.
        const { data: errand, error } = await supabaseClient
            .from('errands')
            .select('*')
            .eq('id', Number(errandId))
            .single();

        console.log("📦 [PAY] fetched errand:", errand, "error:", error);

        if (error || !errand) {
            window.alert("Could not load errand details. Please try again.");
            return;
        }

        if (!errand.assigned_runner_id) {
            window.alert("This errand has no assigned runner yet.");
            return;
        }

        // Fetch the runner's display name.
        const { data: runnerProfile } = await supabaseClient
            .from('public_profiles')
            .select('name')
            .eq('id', errand.assigned_runner_id)
            .single();

        const runnerName = runnerProfile && runnerProfile.name
            ? runnerProfile.name
            : "Runner";

        paymentTargetErrand = {
            id: errand.id,
            runner_id: errand.assigned_runner_id,
            fee: Number(errand.fee || 0),
            runnerName: runnerName
        };

        // Populate the context bar.
        if (paymentRunnerName) paymentRunnerName.textContent = runnerName;
        if (paymentAmount) {
            paymentAmount.textContent = "KSh " + Number(errand.fee || 0).toLocaleString();
        }

        if (paymentForm) paymentForm.reset();

        console.log("✅ [PAY] About to add 'active' to paymentModal");
        paymentModal.classList.add("active");
        console.log("✅ [PAY] paymentModal.className =", paymentModal.className);
        console.log("✅ [PAY] paymentModal computed display =",
            window.getComputedStyle(paymentModal).display);
    }


    // ── Close ──
    function closePaymentModal() {
        if (paymentModal) paymentModal.classList.remove("active");
        paymentTargetErrand = null;
    }

    // Wire the close button.
    if (closePaymentModalButton) {
        closePaymentModalButton.addEventListener("click", closePaymentModal);
    }

    // Click outside to close.
    if (paymentModal) {
        paymentModal.addEventListener("click", function (event) {
            if (event.target === paymentModal) closePaymentModal();
        });
    }

    // Escape to close.
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closePaymentModal();
    });

        // ── Submit ──
    if (paymentForm) {
        paymentForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!paymentTargetErrand) {
                showToast("Something went wrong. Please reopen the errand and try again.", "error");
                return;
            }

            const mpesaInput = document.getElementById("mpesaRef");
            const mpesaRef = (mpesaInput.value || "").trim().toUpperCase();

            if (!mpesaRef) {
                showToast("Please enter the M-Pesa transaction code.", "error");
                mpesaInput.focus();
                return;
            }

            // Basic sanity check — real Safaricom codes are ~10 chars.
            if (mpesaRef.length < 6) {
                showToast("That M-Pesa code looks too short. Please double-check your SMS.", "error");
                mpesaInput.focus();
                return;
            }

            const submitBtn = paymentForm.querySelector("button[type='submit']");
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.dataset.originalText = submitBtn.textContent;
                submitBtn.textContent = "Saving...";
            }

            try {
                // Guard: avoid double-paying the same errand.
                const { data: existing } = await supabaseClient
                    .from('payments')
                    .select('id')
                    .eq('errand_id', Number(paymentTargetErrand.id))
                    .maybeSingle();

                if (existing) {
                    showToast("This errand has already been marked as paid.", "error");
                    closePaymentModal();
                    return;
                }

                const { error: insertError } = await supabaseClient
                    .from('payments')
                    .insert({
                        errand_id: Number(paymentTargetErrand.id),
                        runner_id: paymentTargetErrand.runner_id,
                        customer_id: currentUser.id,
                        amount: Number(paymentTargetErrand.fee),
                        mpesa_ref: mpesaRef,
                        status: "paid_direct",
                        paid_at: new Date().toISOString()
                    });

                if (insertError) {
                    showToast("Could not save payment: " + insertError.message, "error");
                    console.error("Payment insert error:", insertError);
                    return;
                }

                // Success Toast!
                showToast("Payment recorded! Ref: " + mpesaRef, "success");

                const errandId = paymentTargetErrand.id;
                closePaymentModal();
                renderErrands();

                // Re-open details so the green "Paid" badge shows up.
                const { data: refreshed } = await supabaseClient
                    .from('errands').select('*').eq('id', Number(errandId)).single();
                if (refreshed) openErrandDetails(refreshed);

            } catch (err) {
                console.error("Payment submit error:", err);
                showToast("Something went wrong. Please try again.", "error");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = submitBtn.dataset.originalText || "Confirm Payment";
                }
            }
        });
    }

       // ── Wire the "Pay via M-Pesa" button in the details modal ──
    const detailsPayButton = document.getElementById("detailsPayButton");
    console.log("🔧 [PAY] detailsPayButton element:", detailsPayButton);

    if (detailsPayButton) {
        detailsPayButton.addEventListener("click", function () {
            console.log("🎯 [PAY] Button clicked. activeErrandId =", activeErrandId);

            if (activeErrandId == null) {
                console.warn("⚠ [PAY] activeErrandId is null — aborting.");
                return;
            }

            const errandId = activeErrandId;
            console.log("🎯 [PAY] Captured errandId =", errandId);

            closeErrandDetails();
            console.log("🎯 [PAY] Calling openPaymentModal(", errandId, ")");
            openPaymentModal(errandId);
        });
    } else {
        console.error("❌ [PAY] #detailsPayButton not found in DOM!");
    }

    // ==========================================
    // STAGE 2.11 — EDIT BUTTON IN DETAILS MODAL
    // ==========================================

    const detailsEditButton = document.getElementById("detailsEditButton");

    if (detailsEditButton) {
        detailsEditButton.addEventListener("click", async function () {
            if (activeErrandId == null) return;

            // Fetch fresh data from Supabase
            const { data: errand, error } = await supabaseClient
                .from('errands')
                .select('*')
                .eq('id', Number(activeErrandId))
                .single();

            if (error || !errand) {
                window.alert("This errand no longer exists.");
                return;
            }

            if (errand.owner_id !== currentUser.id) {
                window.alert("You can only edit errands you posted.");
                return;
            }

            // STAGE 6.5 TWEAK: Prevent editing once an errand is assigned or completed
            if (errand.status !== "Open") {
                window.alert("You cannot edit an errand once it has been " + errand.status.toLowerCase() + ".");
                return;
            }

            closeErrandDetails();
            openErrandModalInEditMode(errand);
        });
    }
        // ==========================================
    // STAGE 2.10 — "MY ERRANDS" NAV FILTER
    // ==========================================

    const myErrandsNav = document.getElementById("myErrandsNav");
    
    // Highlight the active sidebar link.
    function setActiveNavLink(link) {
        document.querySelectorAll(".nav-link").forEach((el) => {
            el.classList.remove("active");
        });
        if (link) link.classList.add("active");
    }

    if (myErrandsNav) {
        myErrandsNav.addEventListener("click", function (event) {
            event.preventDefault();
            errandFilterMode = "mine";
            setActiveNavLink(myErrandsNav);
            renderErrands();

            // Optional: scroll the errands section into view.
            if (errandGrid && typeof errandGrid.scrollIntoView === "function") {
                errandGrid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }
        // ==========================================
    // STAGE 3.5 — MY OFFERS NAV HANDLER
    // ==========================================

    if (myOffersNav) {
        myOffersNav.addEventListener("click", function (event) {
            event.preventDefault();

            // Defensive: "My Offers" only makes sense for runners.
            // The nav item is hidden for customers (Stage 3.2), but
            // guard anyway in case a future feature invokes this directly.
            if (currentUser.role !== "runner") {
                window.alert("My Offers is available to runner accounts.");
                return;
            }

            errandFilterMode = "offers";
            setActiveNavLink(myOffersNav);
            renderErrands();

            if (errandGrid && typeof errandGrid.scrollIntoView === "function") {
                errandGrid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    // Allow returning to "all errands" view.
    // (We attach this to the Dashboard nav link for simplicity.)
    const dashboardLink = document.getElementById("dashboardNav");
    if (dashboardLink) {
        dashboardLink.addEventListener("click", function (event) {
            event.preventDefault();
            errandFilterMode = "all";
            renderErrands();

            // In runner mode, Dashboard is hidden. If somehow triggered,
            // fall back to highlighting Explore Errands (the runner's home).
            if (currentUser.role === "runner") {
                setActiveNavLink(exploreErrandsNav);
            } else {
                setActiveNavLink(dashboardLink);
            }
        });
    }
        // ==========================================
    // STAGE 3.5 — EXPLORE ERRANDS NAV HANDLER
    // ==========================================
    //
    // "Explore Errands" is the browse view — visible in BOTH roles.
    // For a runner it's the discovery surface; for a customer it's
    // the marketplace view. The behavior is identical to "Dashboard"
    // (show all) but with its own active-highlight and scroll.

    if (exploreErrandsNav) {
        exploreErrandsNav.addEventListener("click", function (event) {
            event.preventDefault();
            errandFilterMode = "all";
            setActiveNavLink(exploreErrandsNav);
            renderErrands();

            if (errandGrid && typeof errandGrid.scrollIntoView === "function") {
                errandGrid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    // Expose so the card renderer can call it.
    window.openErrandDetails = openErrandDetails;
        // ==========================================
    // STAGE 3.1 — ROLE INDICATOR + SWITCHER
    // ==========================================

    const roleSwitcherButton = document.getElementById("roleSwitcherButton");
    const roleSwitcherIcon = document.getElementById("roleSwitcherIcon");
    const roleSwitcherText = document.getElementById("roleSwitcherText");
    const userRoleLabel = document.getElementById("userRoleLabel");

    // Paint the UI to reflect currentUser.role.
    // Declared as a `function` statement (not const) so it's hoisted —
    // setUserRole may call this before this line executes.
    function renderRoleIndicators() {
        if (!currentUser) return; // Guard: User is not loaded yet
        const isRunner = currentUser.role === "runner";

        if (roleSwitcherButton) {
            roleSwitcherButton.classList.toggle("is-runner", isRunner);
        }

        if (roleSwitcherIcon) {
            roleSwitcherIcon.textContent = isRunner ? "🏃" : "👤";
        }

        if (roleSwitcherText) {
            roleSwitcherText.textContent = isRunner ? "Runner" : "Customer";
        }

        if (userRoleLabel) {
            userRoleLabel.textContent = isRunner ? "Runner account" : "Customer account";
        }
    }

    // STAGE 5.1 STEP 6: Role switching is disabled. Role is now a
    // fixed property of your authenticated account.
    if (roleSwitcherButton) {
        roleSwitcherButton.style.display = "none"; // Hide the toggle button
    }


        // ==========================================
    // STAGE 3.2 — ROLE-BASED UI SHELL
    // ==========================================
    //
    // When the user's role changes, three areas of the UI need updating:
    //
    //   1. Sidebar nav (some items shown, some hidden)
    //   2. Welcome banner copy (headline, subtext, tag, button label)
    //   3. Active nav highlight (the customer's "Dashboard" means
    //      something different from the runner's)
    //
    // We put it all in one function so there's a single source of
    // truth — anywhere role changes, call this. No scattered updates.

    // Grab all the shell elements we need (once, at startup).


    function renderRoleBasedUI() {
        if (!currentUser) return; // Guard: User is not loaded yet
        const isRunner = currentUser.role === "runner";
        
        // ── 1a. Toggle Dashboard Service Cards ───────
        const customerGrid = document.getElementById("customerServicesGrid");
        const runnerGrid = document.getElementById("runnerServicesGrid");
        const servicesHeading = document.querySelector("#servicesSection h2");
        const servicesSubtext = document.querySelector("#servicesSection p");

        // Slide 1 Elements
        const slide1Tag = document.getElementById("slide1Tag");
        const slide1Headline = document.getElementById("slide1Headline");
        const slide1Subtext = document.getElementById("slide1Subtext");
        const slide1Caption = document.getElementById("slide1Caption");
        const welcomePrimaryButton = document.getElementById("welcomePrimaryButton");

        if (isRunner) {
            if (customerGrid) customerGrid.style.display = "none";
            if (runnerGrid) runnerGrid.style.display = "grid";
            if (servicesHeading) servicesHeading.textContent = "Runner Action Center";
            if (servicesSubtext) servicesSubtext.textContent = "Jump right back into earning.";

            // Runner Slide 1
            if (slide1Tag) slide1Tag.textContent = "EARN IN YOUR NEIGHBOURHOOD";
            if (slide1Headline) slide1Headline.innerHTML = "Available errands.<br><span>Ready when you are.</span>";
            if (slide1Subtext) slide1Subtext.textContent = "Browse nearby tasks, make your offers, and earn on your own schedule.";
            if (slide1Caption) slide1Caption.textContent = "Local work, real earnings.";
            if (welcomePrimaryButton) welcomePrimaryButton.textContent = "Browse Errands";
            
        } else {
            if (customerGrid) customerGrid.style.display = "grid";
            if (runnerGrid) runnerGrid.style.display = "none";
            if (servicesHeading) servicesHeading.textContent = "What do you need done?";
            if (servicesSubtext) servicesSubtext.textContent = "Choose a service to get started.";

            // Customer Slide 1
            if (slide1Tag) slide1Tag.textContent = "YOUR NEIGHBOURHOOD, CONNECTED";
            if (slide1Headline) slide1Headline.innerHTML = "Your errands.<br><span>Handled with ease.</span>";
            if (slide1Subtext) slide1Subtext.textContent = "Get everyday tasks done by trusted local runners. More time for what matters.";
            if (slide1Caption) slide1Caption.textContent = "Your local errands, simplified.";
            if (welcomePrimaryButton) welcomePrimaryButton.textContent = "+ Post an Errand";
        }

        // ── 2. Sidebar nav items ─────────────────────

        // ── 1. Sidebar nav items ─────────────────────
        // Show/hide by toggling display. `""` restores the element's
        // default (CSS-driven) display. `"none"` hides it.
        if (openErrandNav) openErrandNav.style.display = isRunner ? "none" : "";
        if (myErrandsNav)   myErrandsNav.style.display   = isRunner ? "none" : "";
        if (myOffersNav)    myOffersNav.style.display    = isRunner ? "" : "none";

        // Note: Explore Errands is visible in BOTH modes.
        // (The customer browses too — seeing what runners see.)



        // ── 3. Active nav highlight ──────────────────
        // When we switch to runner mode, default the active link to
        // "Explore Errands" (a runner's home is browsing). When we
        // switch to customer, default to "Dashboard".
        if (isRunner && exploreErrandsNav) {
            setActiveNavLink(exploreErrandsNav);
        } else if (!isRunner && dashboardLink) {
            setActiveNavLink(dashboardLink);
        }
    }

    // Expose so setUserRole() can call it.
    // (setUserRole is defined earlier — it will look this up dynamically
    // via the global, since it can't reference a function declared later
    // unless we promote it. This is the pragmatic bridge.)
    window.renderRoleBasedUI = renderRoleBasedUI;
        // ==========================================
    // STAGE 3.6 — CUSTOMER SEES RECEIVED OFFERS
    // ==========================================
    //
    // When a customer opens their own errand's details modal, we
    // populate the "Offers received" section with the offers that
    // exist for that errand. Hidden for non-owners and runners.
    //
    // Read-only in this stage. Accept/reject comes in Stage 4.0.



            async function renderOffersForErrand(errand) {
        if (!detailsOffersSection || !detailsOffersList) return;

        detailsOffersList.innerHTML = "";
        detailsOffersSection.style.display = "none";

        if (!errand) return;
        if (currentUser.role !== "customer") return;
        if (errand.owner_id !== currentUser.id) return;

        // 1. Fetch the offers
        const { data: allOffers, error } = await supabaseClient
            .from('offers')
            .select('*')
            .eq('errand_id', Number(errand.id))
            .order('created_at', { ascending: false });

        if (error || !allOffers || allOffers.length === 0) {
            return;
        }

        // Filter: If the errand is no longer Open, only show the accepted offer.
        // If it is Open, show all pending offers (as before).
        const errandOffers = (errand.status === "Open") 
            ? allOffers 
            : allOffers.filter(o => o.status === "accepted");
            
        if (errandOffers.length === 0) {
            return;
        }

        // 2. Get the unique runner IDs from these offers
        const runnerIds = [...new Set(errandOffers.map(o => o.runner_id))];
        
        // 3. Fetch the profiles for these runners
        let profilesMap = {};
        if (runnerIds.length > 0) {
            const { data: profiles } = await supabaseClient
                .from('public_profiles')
                .select('id, name, is_verified')
                .in('id', runnerIds);

            if (profiles) {
                profiles.forEach(p => profilesMap[p.id] = p);
            }
        }

        // 4. Render the UI
        detailsOffersSection.style.display = "";
        if (detailsOffersHeading) {
            const isClaim = errandOffers.length === 1 && errandOffers[0].message === "I have claimed this errand for the proposed fee.";
            if (isClaim) {
                detailsOffersHeading.textContent = "Runner Claimed Errand";
            } else {
                detailsOffersHeading.textContent =
                    errandOffers.length === 1
                        ? "1 offer received"
                        : errandOffers.length + " offers received";
            }
        }

        errandOffers.forEach((offer) => {
            const row = document.createElement("div");
            row.className = "details-offer-row";

            const status = offer.status || "pending";
            const amountText = "KSh " + Number(offer.amount || 0).toLocaleString();
            const submittedText = formatRelativeTime(offer.created_at).replace("Posted", "Submitted");
            
            const runnerProfile = profilesMap[offer.runner_id];
            const runnerText = runnerProfile ? runnerProfile.name : "Unknown Runner";
            const runnerVerified = !!(runnerProfile && runnerProfile.is_verified);
            const badgeHtml = runnerVerified
                ? `<span class="trust-badge verified">Verified</span>`
                : `<span class="trust-badge unverified">Not verified</span>`;

            const showActions =
                errand.status === "Open" && offer.status === "pending";

            row.innerHTML = `
                <div class="details-offer-row-top">
                    <span class="details-offer-amount">${amountText}</span>
                    <span class="offer-card-status ${escapeHtml(status)}">${escapeHtml(status)}</span>
                </div>
                <div class="details-offer-meta">${escapeHtml(submittedText)}</div>
                <div class="details-offer-runner">Runner: ${escapeHtml(runnerText)} ${badgeHtml}</div>
                ${offer.message
                    ? `<div class="details-offer-message">"${escapeHtml(offer.message)}"</div>`
                    : ``}
                ${showActions
                    ? `<div class="offer-action-row">
                        <button type="button" class="offer-accept-button" data-runner-verified="${runnerVerified}" data-accept-offer-id="${escapeHtml(offer.id)}">Accept</button>
                        <button type="button" class="offer-reject-button" data-reject-offer-id="${escapeHtml(offer.id)}">Reject</button>
                       </div>`
                    : ``}
            `;

            detailsOffersList.appendChild(row);
        });
    }
        // ==========================================
    // STAGE 4.0 — ACCEPT BUTTON DELEGATION
    // ==========================================
    //
    // The offer rows are rebuilt every time the modal opens, so we
    // can't attach handlers per-button at render time. Instead, we
    // attach ONE handler to the list container and let events bubble
    // up. This is the standard pattern for dynamic lists.

    if (detailsOffersList) {
        detailsOffersList.addEventListener("click", function (event) {

            // ── Accept branch ──
            const acceptBtn = event.target.closest("[data-accept-offer-id]");
            if (acceptBtn) {
                event.preventDefault();
                event.stopPropagation();

                const offerId = acceptBtn.getAttribute("data-accept-offer-id");
                if (!offerId) return;

                const runnerVerified = acceptBtn.getAttribute("data-runner-verified") === "true";
                const warning = runnerVerified ? "" : "⚠ This runner has NOT been verified by Era Find.\n\n";
                const confirmed = window.confirm(
                    warning +
                    "Accept this offer?\n\n" +
                    "The errand will be marked as assigned, and all other " +
                    "pending offers on this errand will be automatically rejected.\n\n" +
                    "This cannot be undone."
                );

                if (!confirmed) return;

                acceptOffer(offerId);
                return;
            }

            // ── Reject branch ──
            const rejectBtn = event.target.closest("[data-reject-offer-id]");
            if (rejectBtn) {
                event.preventDefault();
                event.stopPropagation();

                const offerId = rejectBtn.getAttribute("data-reject-offer-id");
                if (!offerId) return;

                const confirmed = window.confirm(
                    "Reject this offer?\n\n" +
                    "The runner will see this offer as rejected. " +
                    "Your errand stays open for other offers.\n\n" +
                    "This cannot be undone."
                );

                if (!confirmed) return;

                rejectOffer(offerId);
                return;
            }
        });
    }
        // ==========================================
    // STAGE 4.0 — ACCEPT AN OFFER
    // ==========================================
    //
    // Accepting an offer is an ATOMIC three-part change:
    //   1. Target offer → "accepted"
    //   2. Errand       → "Assigned"
    //   3. All other pending offers on the same errand → "rejected"
    //
    // Validates before any write. If any precondition fails, we abort
    // without touching storage. If storage fails mid-write, the next
    // grid render will detect and recover gracefully.

     
async function acceptOffer(offerId) {
    if (!offerId) return;

    try {
        // Call the secure database function
        const { data: { user }, error: authError } =
    await supabaseClient.auth.getUser();

console.table({
    authenticatedUserId: user?.id,
    currentUserId: currentUser?.id,
    idsMatch: user?.id === currentUser?.id,
    currentUserRole: currentUser?.role,
    authError: authError?.message || "None"
});
        const { data, error } = await supabaseClient.rpc(
            'accept_errand_offer',
            {
                p_offer_id: Number(offerId)
            }
        );

        // Handle database errors
        if (error) {
            console.error(
    "OFFER ACCEPTANCE ERROR DETAILS:",
    JSON.stringify({
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
    }, null, 2)
);

            showToast(
                error.message || "Unable to accept this offer.",
                "error"
            );

            return;
        }

        // Confirm successful acceptance
        if (!data || !data.success) {
            showToast(
                "The offer could not be accepted.",
                "error"
            );
            return;
        }

        // Refresh the application
        closeErrandDetails();
        renderErrands();

        showToast(
            "Offer accepted! The errand is now assigned.",
            "success"
        );

    } catch (err) {
        console.error("Unexpected acceptance error:", err);

        showToast(
            "Something went wrong while accepting the offer.",
            "error"
        );
    }
}

        // ==========================================
    // STAGE 4.1 — REJECT AN INDIVIDUAL OFFER
    // ==========================================
    //
    // Rejecting an offer is a SIMPLE state change:
    //   offer.status: "pending" → "rejected"
    //
    // Unlike accept, it does NOT touch the errand, does NOT affect
    // other offers, and does NOT commit the customer to anything.
    // The errand stays "Open" — the customer may still accept a
    // different offer later, or wait for new ones.

        async function rejectOffer(offerId) {
        if (!offerId) return;

        const { error } = await supabaseClient.from('offers')
            .update({ status: "rejected", rejected_at: new Date().toISOString() })
            .eq('id', Number(offerId));

        if (error) {
            window.alert("Unable to reject offer: " + error.message);
            return;
        }

        window.alert("Offer rejected.");
        
        // Refetch the errand to refresh the modal
        const { data: errand } = await supabaseClient.from('errands')
            .select('*').eq('id', Number(activeErrandId)).single();
            
        if (errand) renderOffersForErrand(errand);
        renderErrands();
    }
        // ==========================================
    // STAGE 4.3 — MARK AN ERRAND AS COMPLETE
    // ==========================================
    //
    // Called by the assigned runner to signal "the work is done."
    // Errand state: "Assigned" → "Completed"
    //
    // The offer status is intentionally left alone. Offer lifecycle
    // is independent (pending → accepted | rejected). Completion is
    // an errand property, not an offer property.

       
async function completeErrand(errandId) {
    if (errandId == null) return;
    console.log("COMPLETION IDENTITY CHECK:", {
    errandId: Number(errandId),
    currentUserId: currentUser?.id,
    currentUserRole: currentUser?.role
});

    try {
        const { data, error } = await supabaseClient
            .from('errands')
            .update({
                status: "Completed",
                completed_at: new Date().toISOString()
            })
            .eq('id', Number(errandId))
            .select('id, status, assigned_runner_id')
            .maybeSingle();

        if (error) {
            console.error("ERRAND COMPLETION ERROR:", error);

            showToast(
                "Unable to complete errand: " + error.message,
                "error"
            );
            return;
        }

        if (!data) {
            console.error(
                "NO ERRAND UPDATED. Check runner assignment and RLS permissions.",
                { errandId, currentUserId: currentUser?.id }
            );

            showToast(
                "Completion failed. You may not have permission to update this errand.",
                "error"
            );
            return;
        }

        console.log("ERRAND COMPLETED SUCCESSFULLY:", data);

        await renderErrands();

        if (typeof closeErrandDetails === "function") {
            closeErrandDetails();
        }

        showToast("Errand marked as complete!", "success");

    } catch (err) {
        console.error("UNEXPECTED COMPLETION ERROR:", err);
        showToast("Something went wrong while completing the errand.", "error");
    }
}

        // ==========================================
    // STAGE 3.4 — OFFER MODAL OPEN/CLOSE
    // ==========================================

    const offerModal = document.getElementById("offerModal");
    const closeOfferModalButton = document.getElementById("closeOfferModal");
    const offerForm = document.getElementById("offerForm");
    const offerErrandTitle = document.getElementById("offerErrandTitle");
    const offerErrandMeta = document.getElementById("offerErrandMeta");

    // Open the offer modal, targeted at a specific errand.
    function openOfferModal(errand) {
        if (!offerModal || !errand) return;

        // Guard: only runners make offers.
        // (Customer click handlers should never call this, but the
        // guard is cheap and prevents accidental cross-role invocations.)
        if (currentUser.role !== "runner") {
            window.alert("Only runner accounts can make offers.");
            return;
        }

        offerTargetErrandId = errand.id;

        // Populate the context bar so the runner sees what they're
        // offering on, without needing the full errand card visible.
        if (offerErrandTitle) {
            offerErrandTitle.textContent = errand.title || "(Untitled errand)";
        }
        if (offerErrandMeta) {
            const feeText = "KSh " + Number(errand.fee || 0).toLocaleString();
            offerErrandMeta.textContent = "Customer proposed " + feeText;
        }

        // Clear previous form values.
        offerForm.reset();

        offerModal.classList.add("active");
    }

    // Close the offer modal and clear the target.
    function closeOfferModal() {
        if (offerModal) {
            offerModal.classList.remove("active");
        }
        offerTargetErrandId = null;
    }

    if (closeOfferModalButton) {
        closeOfferModalButton.addEventListener("click", closeOfferModal);
    }

    if (offerModal) {
        offerModal.addEventListener("click", function (event) {
            if (event.target === offerModal) {
                closeOfferModal();
            }
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeOfferModal();
        }
    });
        // ==========================================
    // STAGE 3.4 — OFFER SUBMISSION HANDLER
    // ==========================================

    // Note: All data is now managed by Supabase. 
    // The old localStorage helper functions have been removed.

    if (offerForm) {
                offerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            // ── Validate the target errand ──
            if (offerTargetErrandId == null) {
                window.alert("Something went wrong. Please reopen the errand and try again.");
                return;
            }

            // ── Validate the amount ──
            const amountInput = document.getElementById("offerAmount");
            const amount = Number(amountInput.value);

            if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
                window.alert("Please enter a valid amount between KSh 1 and KSh 100,000.");
                amountInput.focus();
                return;
            }

            // ── Read the message (optional) ──
            const message = document.getElementById("offerMessage").value.trim();

            // ── Enforce "one pending offer per errand" rule ──
            const { data: existingOffers, error: fetchError } = await supabaseClient
                .from('offers')
                .select('id')
                .eq('errand_id', Number(offerTargetErrandId))
                .eq('runner_id', currentUser.id)
                .eq('status', 'pending');

            if (fetchError) {
                console.error("Error checking existing offers:", fetchError);
                window.alert("Could not verify your offers. Please try again.");
                return;
            }

            if (existingOffers && existingOffers.length > 0) {
                window.alert(
                    "You already have a pending offer on this errand.\n\n" +
                    "You can withdraw it before making a new one. " +
                    "(Withdrawal comes in a later update.)"
                );
                return;
            }
            const { data: { user }, error: authError } =
    await supabaseClient.auth.getUser();

console.table({
    authenticatedUserId: user?.id,
    currentUserId: currentUser?.id,
    idsMatch: user?.id === currentUser?.id,
    currentUserRole: currentUser?.role,
    authError: authError?.message || "None"
});

            // ── Insert the new offer into Supabase ──
            const { error: insertError } = await supabaseClient
                .from('offers')
                .insert({
                    errand_id: Number(offerTargetErrandId),
                    runner_id: currentUser.id,
                    amount: amount,
                    message: message,
                    status: "pending"
                });

            if (insertError) {
                window.alert("Unable to save your offer: " + insertError.message);
                console.error("Offer storage error:", insertError);
                return;
            }

            
console.log("Offer submitted successfully.");

showToast(
    "Offer sent! Waiting for customer approval.",
    "success"
);

offerForm.reset();
closeOfferModal();

// Immediately refresh the errand cards.
await renderErrands();

        });
    }
        // ==========================================
    // STAGE 3.5 — OFFER RENDERING
    // ==========================================
        // ==========================================
    // STAGE 4.4 — RUNNER AGGREGATE RATING HELPER
    // ==========================================
    //
    // Returns a small HTML string showing the runner's average
    // rating, or "" if the runner has no ratings yet.
    //
    // Called from createOfferCard. Every offer card shows this
    // so runners see their reputation building over time.

    async function renderRunnerAggregateRating(runnerId) {
    if (!runnerId) return "";

    const { data: reviews } = await supabaseClient
        .from('reviews')
        .select('rating')
        .eq('runner_id', runnerId);

    if (!reviews || reviews.length === 0) return "";

    const sum = reviews.reduce((t, r) => t + Number(r.rating || 0), 0);
    const avg = Math.round((sum / reviews.length) * 10) / 10;
    const fullStars = Math.round(avg);
    const stars = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);

    return `
        <div class="offer-card-runner-rating">
            <span class="rating-stars">${stars}</span>
            <span>${avg.toFixed(1)} · ${reviews.length} rating${reviews.length === 1 ? "" : "s"}</span>
        </div>
    `;
}
    // Build a single offer card element.
    // Requires joining offer → errand to get the errand title and fee.
        function createOfferCard(offer, errand, avgRating = 0, reviewCount = 0) {
        const card = document.createElement("div");
        card.className = "offer-card";

        const status = offer.status || "pending";
        const amountText = "KSh " + Number(offer.amount || 0).toLocaleString();
        const submittedText = formatRelativeTime(offer.created_at).replace("Posted", "Submitted");

        const errandTitle = errand && errand.title
            ? escapeHtml(errand.title)
            : "(Errand removed)";
        const proposedFeeText = errand && Number.isFinite(Number(errand.fee))
            ? "KSh " + Number(errand.fee).toLocaleString()
            : "—";

        // Stage 8: Show payment badge if the errand is completed and paid
        // We'll use a data attribute and fill it via a separate async call
        const paymentBadgePlaceholder = (offer.status === "accepted" && errand && errand.status === "Completed")
            ? `<div class="payment-badge-container" data-payment-errand-id="${offer.errand_id}"></div>`
            : "";

        let ratingHTML = "";
        if (reviewCount > 0) {
            const fullStars = Math.round(avgRating);
            const stars = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
            ratingHTML = `
                <div class="offer-card-runner-rating">
                    <span class="rating-stars">${stars}</span>
                    <span>${avgRating.toFixed(1)} · ${reviewCount} rating${reviewCount === 1 ? "" : "s"}</span>
                </div>
            `;
        }

        card.innerHTML = `
            <div class="offer-card-top">
                <span class="offer-card-status ${status}">${escapeHtml(status)}</span>
                <span class="offer-card-time">${escapeHtml(submittedText)}</span>
            </div>

            <h3>${errandTitle}</h3>

            <div class="offer-card-comparison">
                <div>
                    <small>Your offer</small>
                    <strong class="offer-amount">${amountText}</strong>
                </div>
                <div>
                    <small>Customer proposed</small>
                    <strong>${proposedFeeText}</strong>
                </div>
            </div>

            ${offer.message
                ? `<div class="offer-card-message">"${escapeHtml(offer.message)}"</div>`
                : ``}

            ${offer.status === "accepted"
                ? `<div class="offer-card-actions">
                    <button type="button" class="offer-message-button" data-chat-errand-id="${escapeHtml(offer.errand_id)}">Message customer</button>
                    ${errand && errand.status === "Assigned"
                        ? `<button type="button" class="offer-complete-button" data-complete-errand-id="${escapeHtml(offer.errand_id)}">Mark as complete</button>`
                        : ``}
                   </div>`
                : ``}


            ${ratingHTML}
            ${paymentBadgePlaceholder}
        `;

        // Stage 7 Fix: Make the whole card clickable to open details modal
        // Just like the Errand Cards do. We ignore clicks on the action buttons.
        card.addEventListener("click", function (event) {
            const btn = event.target.closest("button");
            if (btn) return; // Ignore clicks on Message/Complete buttons

            // We need to reconstruct the errand object to pass to openErrandDetails
            if (errand) {
                openErrandDetails(errand);
            } else {
                window.alert("This errand has been removed and details are no longer available.");
            }
        });

        return card;
    }

        async function renderRunnerOffers() {
        if (!errandGrid) return;

        errandGrid.innerHTML = `<div class="errand-empty-state"><strong>Loading offers...</strong></div>`;

        // Fetch the runner's offers from Supabase
        const { data: myOffers, error } = await supabaseClient
            .from('offers')
            .select('*')
            .eq('runner_id', currentUser.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching runner offers:", error);
            errandGrid.innerHTML = `<div class="errand-empty-state"><strong>Error loading offers.</strong></div>`;
            return;
        }

        if (!myOffers || myOffers.length === 0) {
            renderEmptyStateForMode(); 
            return;
        }

        // Fetch all errands to join the titles
        const { data: errands } = await supabaseClient.from('errands').select('id, title, status, fee');
        const errandsById = new Map();
        if (errands) {
            errands.forEach((errand) => errandsById.set(errand.id, errand));
        }

        // Fetch this runner's reviews to calculate average
        const { data: runnerReviews } = await supabaseClient
            .from('reviews')
            .select('rating')
            .eq('runner_id', currentUser.id);

        let avgRating = 0;
        let reviewCount = 0;
        if (runnerReviews && runnerReviews.length > 0) {
            const sum = runnerReviews.reduce((total, r) => total + Number(r.rating || 0), 0);
            avgRating = Math.round((sum / runnerReviews.length) * 10) / 10;
            reviewCount = runnerReviews.length;
        }

        errandGrid.innerHTML = "";

        myOffers.forEach((offer) => {
            // We pass the calculated rating to the card renderer
            errandGrid.appendChild(createOfferCard(offer, errandsById.get(offer.errand_id), avgRating, reviewCount));
        });

        
// Stage 8: Fetch and display payment badges for completed errands
const paymentBadges = errandGrid.querySelectorAll('[data-payment-errand-id]');

for (const badgeContainer of paymentBadges) {
    const errandId = Number(
        badgeContainer.getAttribute('data-payment-errand-id')
    );

    const { data: payment, error } = await supabaseClient
        .from('payments')
        .select('*')
        .eq('errand_id', errandId)
        .maybeSingle();

    if (error) {
        console.error("PAYMENT BADGE FETCH ERROR:", error);
        continue;
    }

    if (payment) {
        badgeContainer.innerHTML = `
            <div style="margin-top: 8px; font-size: 11px; color: #16a34a; font-weight: 700;">
                ✓ PAID via M-Pesa (Ref: ${escapeHtml(payment.mpesa_ref)})
            </div>
        `;
    }
}
}

// NEW: expose so realtime handlers can re-render on payment
window.renderRunnerOffers = renderRunnerOffers;

        // ==========================================
    // STAGE 4.2 — OFFER CARD CHAT DELEGATION
    // ==========================================
    //
    // Delegated click handler on the grid to catch "Message customer"
    // buttons inside accepted offer cards. Same pattern as the accept/
    // reject delegation on detailsOffersList.

    if (errandGrid) {
        errandGrid.addEventListener("click", function (event) {

            // ── Chat button branch ──
            const chatBtn = event.target.closest("[data-chat-errand-id]");
            if (chatBtn) {
                event.preventDefault();
                event.stopPropagation();

                const raw = chatBtn.getAttribute("data-chat-errand-id");
                const errandId = Number(raw);
                if (!Number.isFinite(errandId)) return;

                openChatModal(errandId);
                return;
            }

            // ── Mark-as-complete button branch ──
            const completeBtn = event.target.closest("[data-complete-errand-id]");
            if (completeBtn) {
                event.preventDefault();
                event.stopPropagation();

                const raw = completeBtn.getAttribute("data-complete-errand-id");
                const errandId = Number(raw);
                if (!Number.isFinite(errandId)) return;

                const confirmed = window.confirm(
                    "Mark this errand as complete?\n\n" +
                    "The customer will be notified instantly " +
                    "and this errand will no longer appear as active work.\n\n" +
                    "This cannot be undone."
                );

                if (!confirmed) return;

                completeErrand(errandId);
                return;
            }
        });
    }
        // ==========================================
    // STAGE 4.2 — CHAT MODAL OPEN/CLOSE/RENDER
    // ==========================================

    // Render all messages for a given errand into the thread.
        async function renderChatMessages(errandId) {
        if (!chatThread) return;

        const { data: messages, error } = await supabaseClient
            .from('messages')
            .select('*')
            .eq('errand_id', Number(errandId))
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Could not load messages:", error);
            return;
        }

        chatThread.innerHTML = "";

        if (messages.length === 0) {
            chatThread.innerHTML = `<div class="chat-empty">No messages yet. Say hi — coordination starts here.</div>`;
            return;
        }

        messages.forEach((msg) => {
            const isOwn = msg.sender_id === currentUser.id;

            const el = document.createElement("div");
            el.className = "chat-message " + (isOwn ? "own" : "other");

            // Friendly meta label. "You" for own, role for the other party.
            // We determine the other party's role by comparing their ID to the current user's role.
            const whoLabel = isOwn
                ? "You"
                : (currentUser.role === "customer" ? "Runner" : "Customer");
            const timeText = formatRelativeTime(msg.created_at).replace("Posted", "").trim();

            el.innerHTML = `
                <div class="chat-message-body">${escapeHtml(msg.body)}</div>
                <div class="chat-message-meta">${escapeHtml(whoLabel)} · ${escapeHtml(timeText)}</div>
            `;

            chatThread.appendChild(el);
        });

        // Auto-scroll to bottom (most recent message).
        chatThread.scrollTop = chatThread.scrollHeight;
    }

    // Open chat for a specific errand. Enforces authorization:
    //   - Only the customer-owner OR the assigned runner can open.
    //   - Errand must be Assigned.
        async function openChatModal(errandId) {
        if (!chatModal) return;

        // 1. Fetch the errand directly from Supabase
        const { data: errand, error } = await supabaseClient
            .from('errands')
            .select('*')
            .eq('id', Number(errandId))
            .single();

        if (error || !errand) {
            window.alert("This errand no longer exists.");
            return;
        }
        if (errand.status !== "Assigned" && errand.status !== "Completed") {
            window.alert("You can only message on assigned or completed errands.");
            return;
        }

        // 2. Check authorization (Note: snake_case here!)
        const isOwner = errand.owner_id === currentUser.id;
        const isAssignedRunner = errand.assigned_runner_id === currentUser.id;

        if (!isOwner && !isAssignedRunner) {
            window.alert("You can only message about errands you own or are assigned to.");
            return;
        }

        // ... the rest of the function stays the same!
        chatTargetErrandId = errandId;

        chatTargetErrandId = errandId;

        // Header copy reflects which side we're on.
        if (chatModalTitle) {
            chatModalTitle.textContent = errand.title || "(Errand)";
        }
        if (chatModalSubtitle) {
            chatModalSubtitle.textContent = isOwner
                ? "Message your assigned runner."
                : "Message the customer.";
        }

        renderChatMessages(errandId);

        if (chatForm) chatForm.reset();
        chatModal.classList.add("active");
        if (chatInput) chatInput.focus();

        // ==========================================
        // REAL-TIME CHAT SUBSCRIPTION
        // ==========================================
        // If there is an existing subscription, remove it first
        if (window.currentChatSubscription) {
            supabaseClient.removeChannel(window.currentChatSubscription);
        }

        // Listen for new messages on this specific errand
        window.currentChatSubscription = supabaseClient
            .channel('public:messages:' + errandId)
            .on(
                'postgres_changes',
                { 
                    event: 'INSERT', 
                    schema: 'public', 
                    table: 'messages',
                    filter: 'errand_id=eq.' + errandId 
                },
                (payload) => {
                    console.log("New message received live:", payload.new);
                    // Automatically re-render the thread when a new message arrives
                    renderChatMessages(errandId);
                }
            )
            .subscribe();
    }

    function closeChatModal() {
        if (chatModal) chatModal.classList.remove("active");
        chatTargetErrandId = null;

        // Clean up the real-time subscription when closing
        if (window.currentChatSubscription) {
            supabaseClient.removeChannel(window.currentChatSubscription);
            window.currentChatSubscription = null;
        }
    }

    // ── Close handlers ──
    if (closeChatModalButton) {
        closeChatModalButton.addEventListener("click", closeChatModal);
    }
    if (chatModal) {
        chatModal.addEventListener("click", function (event) {
            if (event.target === chatModal) closeChatModal();
        });
    }
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeChatModal();
    });

    // ── Send handler ──
    if (chatForm) {
                chatForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (chatTargetErrandId == null) {
                window.alert("Something went wrong. Please reopen the chat.");
                return;
            }

            const body = chatInput.value.trim();

            if (!body) return; // Empty — silent no-op
            if (body.length > 500) {
                window.alert("Message must be under 500 characters.");
                return;
            }

            // Build and persist the message to Supabase
            const { error } = await supabaseClient
                .from('messages')
                .insert({
                    errand_id: Number(chatTargetErrandId),
                    sender_id: currentUser.id,
                    body: body
                });

            if (error) {
                window.alert("Unable to send message: " + error.message);
                console.error("Message storage error:", error);
                return;
            }

            chatInput.value = "";
            await renderChatMessages(chatTargetErrandId);

            console.log("Message sent successfully.");
        });
    }

    // Expose so other modules/blocks can open chat.
    window.openChatModal = openChatModal;
        // ==========================================
    // STAGE 4.4 — RATING: HELPERS, OPEN/CLOSE, SUBMIT
    // ==========================================

    // Clear star button state and reset internal selection.
    function resetStarRating() {
        rateSelectedStars = 0;
        const buttons = starRating.querySelectorAll(".star-button");
        buttons.forEach((btn) => btn.classList.remove("selected", "hovered"));
        if (starRatingHint) {
            starRatingHint.textContent = "Tap a star to rate";
        }
    }

    // Paint star buttons to reflect the currently selected level.
    function paintStarRating() {
        const buttons = starRating.querySelectorAll(".star-button");
        buttons.forEach((btn) => {
            const value = Number(btn.getAttribute("data-star"));
            btn.classList.toggle("selected", value <= rateSelectedStars);
        });

        if (starRatingHint) {
            if (rateSelectedStars === 0) {
                starRatingHint.textContent = "Tap a star to rate";
            } else {
                const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
                starRatingHint.textContent =
                    rateSelectedStars + " of 5 — " + labels[rateSelectedStars];
            }
        }
    }

    // Hover-preview (visual only; doesn't change rateSelectedStars).
    function previewStarRating(hoverLevel) {
        const buttons = starRating.querySelectorAll(".star-button");
        buttons.forEach((btn) => {
            const value = Number(btn.getAttribute("data-star"));
            btn.classList.toggle("hovered", value <= hoverLevel && rateSelectedStars === 0);
        });
    }

    // Clear hover preview.
    function clearStarPreview() {
        const buttons = starRating.querySelectorAll(".star-button");
        buttons.forEach((btn) => btn.classList.remove("hovered"));
    }

    // Star click: lock in the selection.
    if (starRating) {
        starRating.addEventListener("click", function (event) {
            const starBtn = event.target.closest(".star-button");
            if (!starBtn) return;

            event.preventDefault();

            const value = Number(starBtn.getAttribute("data-star"));
            if (!Number.isFinite(value) || value < 1 || value > 5) return;

            rateSelectedStars = value;
            clearStarPreview();
            paintStarRating();
        });

        starRating.addEventListener("mouseover", function (event) {
            const starBtn = event.target.closest(".star-button");
            if (!starBtn) return;
            const value = Number(starBtn.getAttribute("data-star"));
            if (Number.isFinite(value)) previewStarRating(value);
        });

        starRating.addEventListener("mouseout", function (event) {
            if (event.target.closest(".star-button")) {
                clearStarPreview();
            }
        });
    }

    // Open the rate modal for a specific errand.
    async function openRateModal(errandId) {
        if (!rateModal) return;

        // Fetch fresh errand data from Supabase
        const { data: errand, error } = await supabaseClient
            .from('errands')
            .select('*')
            .eq('id', Number(errandId))
            .single();

        if (error || !errand) {
            window.alert("This errand no longer exists.");
            return;
        }

        // Authorization: only the owner-customer can rate.
        if (errand.owner_id !== currentUser.id) {
            window.alert("You can only rate errands you posted.");
            return;
        }

        // Only completed errands can be rated.
        if (errand.status !== "Completed") {
            window.alert("You can rate a runner only after the errand is completed.");
            return;
        }

        // Prevent double rating.
        const { data: existingReviews } = await supabaseClient
            .from('reviews').select('id').eq('errand_id', Number(errandId));
            
        if (existingReviews && existingReviews.length > 0) {
            window.alert("You've already rated this errand.");
            return;
        }

        rateTargetErrandId = errandId;
        resetStarRating();

        if (rateForm) rateForm.reset();
        rateModal.classList.add("active");
    }

    function closeRateModal() {
        if (rateModal) rateModal.classList.remove("active");
        rateTargetErrandId = null;
        rateSelectedStars = 0;
    }

    if (closeRateModalButton) {
        closeRateModalButton.addEventListener("click", closeRateModal);
    }
    if (rateModal) {
        rateModal.addEventListener("click", function (event) {
            if (event.target === rateModal) closeRateModal();
        });
    }
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeRateModal();
    });
        // ==========================================
    // STAGE 7.2 — REPORT MODAL OPEN/CLOSE/SUBMIT
    // ==========================================
    
    function closeReportModal() {
        if (reportModal) reportModal.classList.remove("active");
        reportTargetErrand = null;
    }

    if (closeReportModalButton) {
        closeReportModalButton.addEventListener("click", closeReportModal);
    }
    if (reportModal) {
        reportModal.addEventListener("click", function (event) {
            if (event.target === reportModal) closeReportModal();
        });
    }
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeReportModal();
    });

    // The button inside the details modal that opens the report modal
    const detailsReportButton = document.getElementById("detailsReportButton");
    if (detailsReportButton) {
        detailsReportButton.addEventListener("click", async function () {
            if (activeErrandId == null) return;
            
            // Fetch latest errand to make sure we have the assigned runner
            const { data: errand } = await supabaseClient
                .from('errands')
                .select('*')
                .eq('id', Number(activeErrandId))
                .single();

            if (!errand) return;

            reportTargetErrand = errand;
            if (reportForm) reportForm.reset();
            closeErrandDetails();
            reportModal.classList.add("active");
        });
    }

    // Submit handler
    if (reportForm) {
        reportForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!reportTargetErrand) return;

            const reason = document.getElementById("reportReason").value;
            const details = document.getElementById("reportDetails").value.trim();
            
            if (!reason) {
                window.alert("Please select a reason for the report.");
                return;
            }

            // Determine who is being reported
            const reportedUserId = (currentUser.id === reportTargetErrand.owner_id) 
                ? reportTargetErrand.assigned_runner_id 
                : reportTargetErrand.owner_id;

            const submitBtn = document.getElementById("reportSubmitButton");
            submitBtn.disabled = true;
            submitBtn.textContent = "Submitting...";

            const { error } = await supabaseClient.from("reports").insert({
                errand_id: reportTargetErrand.id,
                reporter_id: currentUser.id,
                reported_user_id: reportedUserId,
                reason: reason,
                details: details,
                status: "pending"
            });

            if (error) {
                console.error("Report submission error:", error);
                window.alert("Unable to submit report: " + error.message);
                submitBtn.disabled = false;
                submitBtn.textContent = "Submit Report";
                return;
            }

            closeReportModal();
            window.alert("Thank you. Your report has been received and will be reviewed by our team.");
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Report";
        });
    }

    // Submission handler.
    if (rateForm) {
                rateForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (rateTargetErrandId == null) {
                window.alert("Something went wrong. Please reopen the rating.");
                return;
            }

            if (rateSelectedStars < 1 || rateSelectedStars > 5) {
                window.alert("Please select a rating from 1 to 5 stars.");
                return;
            }

            // Fetch the errand's assigned runner directly from Supabase
            const { data: errandData, error: errandError } = await supabaseClient
                .from('errands')
                .select('assigned_runner_id')
                .eq('id', Number(rateTargetErrandId))
                .single();

            if (errandError || !errandData) {
                window.alert("Could not verify errand details.");
                return;
            }

            // Insert review into Supabase
            const { error: insertError } = await supabaseClient
                .from('reviews')
                .insert({
                    errand_id: Number(rateTargetErrandId),
                    customer_id: currentUser.id,
                    runner_id: errandData.assigned_runner_id,
                    rating: rateSelectedStars,
                    text: rateText.value.trim()
                });

            if (insertError) {
                console.error("Review storage error:", insertError);
                window.alert("Unable to save rating: " + insertError.message);
                return;
            }

            closeRateModal();
            renderErrands();
            window.alert("Thank you! Your rating has been saved.");
            console.log("Review submitted successfully.");
        });
    }

    // Expose for the details modal button.
    window.openRateModal = openRateModal;

        // ==========================================
    // SMOOTH SCROLL FOR "VIEW ALL" BUTTONS
    // ==========================================
    
    const viewAllServicesBtn = document.getElementById("viewAllServicesBtn");
    const viewAllErrandsBtn = document.getElementById("viewAllErrandsBtn");

    if (viewAllServicesBtn) {
        viewAllServicesBtn.addEventListener("click", function (e) {
            e.preventDefault();
            const servicesSection = document.getElementById("servicesSection");
            if (servicesSection) {
                servicesSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    if (viewAllErrandsBtn) {
        viewAllErrandsBtn.addEventListener("click", function (e) {
            e.preventDefault();
            const errandsSection = document.getElementById("errandsSection");
            if (errandsSection) {
                errandsSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }
        // ==========================================
    // MAKE CATEGORY CARDS CLICKABLE
    // ==========================================
    const categoryCards = document.querySelectorAll(".category-card");
    
    if (categoryCards.length > 0) {
        categoryCards.forEach(card => {
            card.addEventListener("click", function() {
                // Ignore the new Runner cards (they have their own inline onclick handlers)
                if (!this.hasAttribute("data-category")) {
                    return;
                }

                // Only customers can post errands
                if (currentUser.role !== "customer") {
                    window.alert("Only customer accounts can post errands.");
                    return;
                }

                const category = this.getAttribute("data-category");
                
                // Open the modal streamlined specifically for this category
                openErrandModalWithCategory(category);
            });
        });
    }
        // ==========================================
    // RUNNER: FIND WORK BUTTON
    // ==========================================
    const runnerFindWorkBtn = document.getElementById("runnerFindWorkBtn");
    if (runnerFindWorkBtn) {
        runnerFindWorkBtn.addEventListener("click", function() {
            // 1. Reset the filter to show all errands
            errandFilterMode = "all";
            
            // 2. Highlight the Explore Errands sidebar link
            if (typeof setActiveNavLink === "function" && exploreErrandsNav) {
                setActiveNavLink(exploreErrandsNav);
            }

            // 3. Re-render the grid
            if (typeof renderErrands === "function") {
                renderErrands();
            }

            // 4. Scroll down to the errand grid
            if (errandGrid && typeof errandGrid.scrollIntoView === "function") {
                errandGrid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }


        // ==========================================
    // STAGE 5.1 STEP 6 — INITIALIZE APP
    // ==========================================
    // 
    // This is the final step of the boot sequence. We ask Supabase 
    // who is logged in. If there's a user, we load the app. If not,
    // the auth screen stays visible and we wait for the user.


        // ==========================================
    // STAGE 4.4 — DISPLAY THE SUBMITTED RATING
    // ==========================================

    // Called from openErrandDetails. Reveals the rating section on
    // the errand's details modal if this errand has been reviewed.
            async function renderRatingForErrand(errand) {
    if (!detailsRatingSection || !detailsRatingDisplay) return;

    // Reset first — assume "no rating" until proven otherwise.
    detailsRatingSection.style.display = "none";
    detailsRatingDisplay.innerHTML = "";

    if (!errand) return;

    // Fetch the review for THIS specific errand from Supabase
    const { data: reviews, error } = await supabaseClient
        .from('reviews')
        .select('*')
        .eq('errand_id', Number(errand.id));

    if (error) {
        console.error("Error fetching rating:", error);
        return;
    }

    if (!reviews || reviews.length === 0) return; // No review yet

    const review = reviews[0];

       // Fetch the name of the customer who actually wrote this review
    const { data: customerProfile } = await supabaseClient
        .from('public_profiles')
        .select('name')
        .eq('id', review.customer_id)
        .single();

    const customerName = customerProfile && customerProfile.name
        ? customerProfile.name
        : "Customer";

    const ratingNum = Number(review.rating) || 0;
    const fullStars = Math.round(ratingNum);
    const stars = "★".repeat(fullStars) + "☆".repeat(Math.max(0, 5 - fullStars));

    detailsRatingSection.style.display = "";
    detailsRatingDisplay.innerHTML = `
        <div class="details-rating-stars">${stars}</div>
        <div class="details-rating-text">${escapeHtml(review.text || "No written feedback.")}</div>
        <div class="details-rating-meta">— ${escapeHtml(customerName)}</div>
    `;
}

        let realtimeStarted = false;
    function startRealtime() {
        if (realtimeStarted || !currentUser) return;
        realtimeStarted = true;

        if (currentUser.role === "customer") {
            console.log("Initializing Realtime Listener for Customer...");

            supabaseClient.channel('offers-live-stream')
                .on(
                    'postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'offers' },
                    async (payload) => {
                        const newOffer = payload.new;
                        const { data: errand } = await supabaseClient
                            .from('errands')
                            .select('owner_id, title')
                            .eq('id', newOffer.errand_id)
                            .single();
                        if (errand && errand.owner_id === currentUser.id) {
                            const { data: runner } = await supabaseClient
                                .from('public_profiles')
                                .select('name')
                                .eq('id', newOffer.runner_id)
                                .single();
                            const runnerName = runner ? runner.name : "A Runner";
                            const amount = "KSh " + Number(newOffer.amount).toLocaleString();
                            // Trigger the notification
                            showToast(`💰 New Offer: ${runnerName} offered ${amount}`, "success");
                            if (typeof renderErrands === "function") renderErrands();
                        }
                    }
                )
                .subscribe((status) => {
                    console.log("📡 OFFERS REALTIME STATUS:", status);
                });
                 // 2. LISTEN FOR ERRAND STATUS UPDATES (e.g., Runner marks it complete)
            supabaseClient.channel('errands-status-stream')
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'errands' },
                    async (payload) => {
                        const updatedErrand = payload.new;
                        const oldErrand = payload.old;

                        // Only notify if it's YOUR errand and the status actually changed
                        if (updatedErrand.owner_id === currentUser.id && updatedErrand.status !== oldErrand.status) {
                            
                           if (updatedErrand.status === "Assigned") {
    showToast(`🏃 A runner accepted your errand: "${updatedErrand.title}"`, "info");
}

                            // Refresh the UI automatically
                            if (typeof renderErrands === "function") renderErrands();
                        }
                    }
                )
                .subscribe((status) => {
                    console.log("📡 ERRANDS REALTIME STATUS:", status);
                });

            supabaseClient.channel('errands-live-stream')
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'errands' },
                    async (payload) => {
                        const updatedErrand = payload.new;
                        if (updatedErrand.owner_id === currentUser.id && updatedErrand.status === "Completed") {
                            const { data: runner } = await supabaseClient
                                .from('public_profiles')
                                .select('name')
                                .eq('id', updatedErrand.assigned_runner_id)
                                .single();
                            const runnerName = runner ? runner.name : "Your runner";
                            showToast(`✅ ${runnerName} has marked "${updatedErrand.title}" as complete. Please review and rate.`, "success");
                            if (typeof renderErrands === "function") renderErrands();
                        }
                    }
                )
                .subscribe((status) => {
                    console.log("📡 ERRANDS REALTIME STATUS:", status);
                });

        } else if (currentUser.role === "runner") {
            console.log("Initializing Realtime Listener for Runner...");
            
// ==========================================
// RUNNER RATING NOTIFICATIONS
// ==========================================

const shownReviewNotificationIds = new Set();

const handleRunnerReviewNotification = async (notification) => {
    if (!notification) return;

    const notificationId = String(notification.id);

    // Prevent duplicate toast notifications.
    if (shownReviewNotificationIds.has(notificationId)) return;

    shownReviewNotificationIds.add(notificationId);

    const rating = Number(notification.rating);

    const toastType = rating === 1
        ? "error"
        : rating <= 3
            ? "info"
            : "success";

    showToast("⭐ " + notification.message, toastType);

    // Mark this notification as read.
    const { error } = await supabaseClient
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notification.id)
        .eq("recipient_id", currentUser.id);

    if (error) {
        console.error("Could not mark rating notification as read:", error);
    }
};

const loadUnreadRunnerNotifications = async () => {
    const { data, error } = await supabaseClient
        .from("notifications")
        .select("id, message, rating")
        .eq("recipient_id", currentUser.id)
        .eq("is_read", false)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Unable to load runner notifications:", error);
        return;
    }

    for (const notification of (data || [])) {
        await handleRunnerReviewNotification(notification);
    }
};

// Listen for new notifications addressed to this runner.
supabaseClient
    .channel("runner-rating-notifications")
    .on(
        "postgres_changes",
        {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `recipient_id=eq.${currentUser.id}`
        },
        (payload) => {
            handleRunnerReviewNotification(payload.new);
        }
    )
    .subscribe((status) => {
        console.log("⭐ RUNNER RATING NOTIFICATION STATUS:", status);

        // Retrieve notifications missed while offline.
        if (status === "SUBSCRIBED") {
            loadUnreadRunnerNotifications();
        }
    });


            supabaseClient.channel('runner-offers-live')
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'offers' },
                    async (payload) => {
                        const updatedOffer = payload.new;
                        if (updatedOffer.runner_id === currentUser.id) {
                            if (updatedOffer.status === "accepted") {
                                const { data: errand } = await supabaseClient
                                    .from('errands')
                                    .select('title')
                                    .eq('id', updatedOffer.errand_id)
                                    .single();
                                const errandTitle = errand ? errand.title : "an errand";
                                showToast(`🎉 Your offer for "${errandTitle}" was accepted. Check your offers to message the customer.`, "success");
                            } else if (updatedOffer.status === "rejected") {
                                const { data: errand } = await supabaseClient
                                    .from('errands')
                                    .select('title')
                                    .eq('id', updatedOffer.errand_id)
                                    .single();
                                const errandTitle = errand ? errand.title : "an errand";
                                showToast(`❌ Your offer for "${errandTitle}" was declined by the customer.`, "error");
                            }
                            if (typeof renderErrands === "function") renderErrands();
                        }
                    }
                )
                .subscribe((status) => {
                    console.log("📡 RUNNER OFFERS REALTIME STATUS:", status);
                });

            // ==========================================
            // RUNNER — PAYMENT RECEIVED NOTIFICATIONS
            // ==========================================
            //
            // Fires when the customer inserts a row into `payments`
            // for any errand this runner completed. Re-renders the
            // My Offers view so the "Paid via M-Pesa (Ref: …)" pill
            // appears without a manual refresh, and toasts the runner.

                        supabaseClient
                .channel("runner-payments-live")
                .on(
                    "postgres_changes",
                    {
                        event: "INSERT",
                        schema: "public",
                        table: "payments"
                        // filter removed — guarded client-side below
                    },
                    async (payload) => {
                        const payment = payload.new;

                        // Client-side guard replaces the server filter.
                        if (payment.runner_id !== currentUser.id) return;

                        const { data: errand } = await supabaseClient
                            .from("errands")
                            .select("title")
                            .eq("id", payment.errand_id)
                            .single();

                        const errandTitle = errand && errand.title
                            ? errand.title
                            : "an errand";

                        const amountText =
                            "KSh " + Number(payment.amount || 0).toLocaleString();

                        showToast(
                            `💸 Payment received: ${amountText} for "${errandTitle}" (Ref: ${payment.mpesa_ref})`,
                            "success"
                        );

                        if (typeof window.renderRunnerOffers === "function") {
                            window.renderRunnerOffers();
                        }
                    }
                )
                .subscribe((status) => {
                    console.log("📡 RUNNER PAYMENTS REALTIME STATUS:", status);
                });
                        } // Close the runner role branch.
    } // Close startRealtime().

    async function initializeApp() {
        document.body.classList.add("is-loading");

        const isAuthenticated = await loadAuthenticatedUser();

        if (passwordRecoveryActive) {
            showPasswordRecoveryForm();
            showAuthScreen();
        } else if (isAuthenticated) {
            // Paint the UI.
            renderRoleIndicators();
            renderRoleBasedUI();
            renderErrands();
            hideAuthScreen();
            
            startRealtime();
        } else {
            // No user, show the auth screen safely
            showAuthScreen();
        }
        
        // Remove the loading states
        document.getElementById("app").classList.remove("app-loading");
        document.body.classList.remove("is-loading");
    }
        // ==========================================
    // PLACEHOLDERS FOR FUTURE FEATURES
    // ==========================================
    const profileLinks = document.querySelectorAll('.nav-link');
    profileLinks.forEach(link => {
        if (link.textContent.includes("My Profile") || link.textContent.includes("Settings")) {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                window.alert("This feature is coming in a future update!");
            });
        }
    });

    // Fix the "My Earnings" placeholder card
    const earningsCards = document.querySelectorAll('.category-card');
    earningsCards.forEach(card => {
        if (card.textContent.includes("My Earnings")) {
            card.addEventListener("click", () => {
                window.alert("Earnings tracking will be available soon! Complete errands to build your reputation.");
            });
        }
    });


         // Start the app.
initializeApp();

// CLOSE THE MAIN DOMContentLoaded CALLBACK


// ==========================================
// STAGE 7.5 — TOAST NOTIFICATIONS
// ==========================================

    // ==========================================
    // STAGE 7.5 — TOAST NOTIFICATIONS
    // ==========================================
    

// ==========================================

        // ==========================================
    // WELCOME SLIDER LOGIC
    // ==========================================
    let currentSlide = 0;
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    let slideInterval;

    function showSlide(index) {
        // Reset all slides and dots
        slides.forEach(s => s.classList.remove("active"));
        dots.forEach(d => d.classList.remove("active"));

        // Activate the target slide and dot
        if (slides[index]) slides[index].classList.add("active");
        if (dots[index]) dots[index].classList.add("active");

        currentSlide = index;
    }

    // Function exposed to the inline HTML onclick
    window.goToSlide = function(index) {
        showSlide(index);
        resetSlideTimer(); // Reset timer so it doesn't instantly swipe after clicking
    };

    function nextSlide() {
        let nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }

    function startSlideTimer() {
        slideInterval = setInterval(nextSlide, 5000); // 5000ms = 5 seconds
    }

    function resetSlideTimer() {
        clearInterval(slideInterval);
        startSlideTimer();
    }

       // Start the slider if it exists on the page
       if (slides.length > 0) {
        startSlideTimer();
    }
});
