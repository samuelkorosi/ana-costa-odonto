document.addEventListener("DOMContentLoaded", () => {
    const WHATSAPP_NUMBER = "5512990000000";
    const COOKIE_KEY = "ana_costa_cookie_pref_v1";

    /* ----------------------------------------------------
     * 1. Ano dinâmico no rodapé
     * ---------------------------------------------------- */
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    /* ----------------------------------------------------
     * 2. Sombra do header ao rolar (listener passivo)
     * ---------------------------------------------------- */
    const navContainer = document.getElementById("nav-container");
    const updateHeaderState = () => {
        if (!navContainer) return;
        navContainer.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    window.addEventListener("scroll", updateHeaderState, { passive: true });
    updateHeaderState();

    /* ----------------------------------------------------
     * 3. Menu mobile (drawer acessível)
     * ---------------------------------------------------- */
    const menuBtn = document.getElementById("mobile-menu-btn");
    const closeMenuBtn = document.getElementById("close-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileBackdrop = document.getElementById("mobile-menu-backdrop");
    const mobilePanel = document.getElementById("mobile-menu-panel");
    const mobileLinks = document.querySelectorAll(".mobile-nav-link");

    const openMenu = () => {
        if (!mobileMenu || !mobileBackdrop || !mobilePanel || !menuBtn) return;
        mobileMenu.classList.remove("hidden");
        mobileMenu.setAttribute("aria-hidden", "false");
        menuBtn.setAttribute("aria-expanded", "true");
        document.body.classList.add("overflow-hidden");

        requestAnimationFrame(() => {
            mobileBackdrop.classList.remove("opacity-0");
            mobilePanel.classList.remove("translate-x-full");
        });
    };

    const closeMenu = () => {
        if (!mobileMenu || !mobileBackdrop || !mobilePanel || !menuBtn) return;
        mobileBackdrop.classList.add("opacity-0");
        mobilePanel.classList.add("translate-x-full");
        menuBtn.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute("aria-hidden", "true");
        document.body.classList.remove("overflow-hidden");

        setTimeout(() => {
            mobileMenu.classList.add("hidden");
        }, 300);
    };

    menuBtn?.addEventListener("click", openMenu);
    closeMenuBtn?.addEventListener("click", closeMenu);
    mobileBackdrop?.addEventListener("click", closeMenu);
    mobileLinks.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileMenu && !mobileMenu.classList.contains("hidden")) {
            closeMenu();
        }
    });

    /* ----------------------------------------------------
     * 4. Link ativo no menu e reveal sutil via IntersectionObserver
     * ---------------------------------------------------- */
    const navLinks = document.querySelectorAll(".nav-link");
    const trackedSections = document.querySelectorAll("main section[id]");

    if ("IntersectionObserver" in window) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.getAttribute("id");
                    if (!id) return;

                    const matchingLink = document.querySelector(`.nav-link[href="#${id}"]`);
                    if (!matchingLink) return; // evita erro em seções sem link no header

                    navLinks.forEach((link) => link.classList.remove("is-active"));
                    matchingLink.classList.add("is-active");
                });
            },
            {
                rootMargin: "-35% 0px -55% 0px",
                threshold: 0,
            }
        );

        trackedSections.forEach((section) => navObserver.observe(section));

        const revealElements = document.querySelectorAll(".reveal-on-scroll");
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target); // dispara apenas 1 vez
                });
            },
            {
                threshold: 0.1,
                rootMargin: "0px 0px -40px 0px",
            }
        );

        revealElements.forEach((el) => revealObserver.observe(el));
    } else {
        document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
            el.classList.add("is-visible");
        });
    }

    /* ----------------------------------------------------
     * 5. Mini-fluxo de pré-agendamento (gera link do WhatsApp)
     * ---------------------------------------------------- */
    const reasonButtons = document.querySelectorAll("#reason-options .chip-btn");
    const periodButtons = document.querySelectorAll("#period-options .chip-btn");
    const nameInput = document.getElementById("patient-name");
    const messagePreview = document.getElementById("message-preview");
    const whatsappSubmit = document.getElementById("whatsapp-submit");
    const copyBtn = document.getElementById("copy-message-btn");
    const copyLabel = document.getElementById("copy-btn-label");

    let selectedReason = "Avaliação / Limpeza";
    let selectedPeriod = "manhã (08h–12h)";
    let currentMessage = "";

    const updateSchedulingMessage = () => {
        const cleanName = nameInput?.value.trim() ?? "";
        const greeting = cleanName ? `Olá, Dra. Ana! Me chamo ${cleanName}.` : "Olá, Dra. Ana!";
        currentMessage = `${greeting} Vim pelo site e gostaria de agendar uma consulta para ${selectedReason}. Meu melhor período costuma ser ${selectedPeriod}. Pode me informar os horários disponíveis?`;

        if (messagePreview) {
            messagePreview.textContent = currentMessage;
        }
        if (whatsappSubmit) {
            whatsappSubmit.setAttribute(
                "href",
                `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(currentMessage)}`
            );
        }
    };

    reasonButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            reasonButtons.forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            selectedReason = btn.dataset.reason || selectedReason;
            updateSchedulingMessage();
        });
    });

    periodButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            periodButtons.forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            selectedPeriod = btn.dataset.period || selectedPeriod;
            updateSchedulingMessage();
        });
    });

    nameInput?.addEventListener("input", updateSchedulingMessage);

    copyBtn?.addEventListener("click", async () => {
        if (!currentMessage) return;
        try {
            await navigator.clipboard.writeText(currentMessage);
            if (copyLabel) {
                copyLabel.textContent = "Copiado!";
                setTimeout(() => {
                    copyLabel.textContent = "Copiar";
                }, 2000);
            }
        } catch {
            // Fallback simples caso o navegador bloqueie clipboard API (ex.: file://)
            const temp = document.createElement("textarea");
            temp.value = currentMessage;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
            if (copyLabel) {
                copyLabel.textContent = "Copiado!";
                setTimeout(() => {
                    copyLabel.textContent = "Copiar";
                }, 2000);
            }
        }
    });

    updateSchedulingMessage();

    /* ----------------------------------------------------
     * 6. Aviso discreto de cookies / LGPD
     * ---------------------------------------------------- */
    const cookieBanner = document.getElementById("cookie-banner");
    const acceptCookiesBtn = document.getElementById("cookie-accept-btn");
    const declineCookiesBtn = document.getElementById("cookie-decline-btn");
    const openCookiePrefsBtn = document.getElementById("open-cookie-prefs-btn");

    const showCookieBanner = () => cookieBanner?.classList.remove("hidden");
    const hideCookieBanner = (value) => {
        try {
            localStorage.setItem(COOKIE_KEY, value);
        } catch {
            // Ignora se storage estiver desabilitado
        }
        cookieBanner?.classList.add("hidden");
    };

    try {
        if (!localStorage.getItem(COOKIE_KEY)) {
            showCookieBanner();
        }
    } catch {
        // Sem acesso a localStorage
    }

    acceptCookiesBtn?.addEventListener("click", () => hideCookieBanner("accepted"));
    declineCookiesBtn?.addEventListener("click", () => hideCookieBanner("essential_only"));
    openCookiePrefsBtn?.addEventListener("click", showCookieBanner);

    /* ----------------------------------------------------
     * 7. Modal de Política de Privacidade (<dialog>)
     * ---------------------------------------------------- */
    const privacyModal = document.getElementById("privacy-modal");
    const openPrivacyBtn = document.getElementById("open-privacy-btn");
    const bannerPrivacyLink = document.getElementById("banner-privacy-link");
    const closePrivacyBtn = document.getElementById("close-privacy-btn");
    const okPrivacyBtn = document.getElementById("ok-privacy-btn");

    const openPrivacy = () => privacyModal?.showModal();
    const closePrivacy = () => privacyModal?.close();

    openPrivacyBtn?.addEventListener("click", openPrivacy);
    bannerPrivacyLink?.addEventListener("click", openPrivacy);
    closePrivacyBtn?.addEventListener("click", closePrivacy);
    okPrivacyBtn?.addEventListener("click", closePrivacy);

    privacyModal?.addEventListener("click", (event) => {
        const rect = privacyModal.getBoundingClientRect();
        const isOutside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;
        if (isOutside) {
            closePrivacy();
        }
    });
});
