let debounceTimer;

document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector("nav");
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll("nav a");

    function highlightMenu() {
        let scrollPosition = window.scrollY;

        sections.forEach((section) => {
            const sectionTop = section.offsetTop - (window.innerWidth / 5); // Pequeno ajuste para ativar antes de chegar no topo exato
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute("id");

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach((link) => {
                    link.classList.remove("active");
                });

                document.querySelector(`nav a[href="#${sectionId}"]`).classList.add("active");
            }
        });
    }

    function toggleShadowNav() {
        if (window.scrollY > 50) {
            nav.style.boxShadow = "0 4px 10px rgba(0, 0, 0, 0.15)";
        } else {
            nav.style.boxShadow = "none";
        }
    }

    window.addEventListener("scroll", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            highlightMenu();
            toggleShadowNav();
        }, 150);  // Aguarda 150ms após o último scroll
    });
});