/* ==========================================================================
   Sk Saifur Rahaman — Portfolio & Workspace Interactions
   ========================================================================== */
(function () {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       Project Case Study Data (Source of truth for the slide-over drawer)
       ---------------------------------------------------------------------- */
    const PROJECTS = {
        ims: {
            kicker: "01 / Web App",
            title: "i MS — School Management System",
            image: "assets/project-ims.jpg",
            alt: "Minimalist tablet and phone displaying modular school management layout",
            desc: "A full-stack school operations platform packaged for both web and Android. Designed for institutions needing fast, dependable daily attendance, role-separated access, fee records, and printable student documents without heavy legacy software.",
            highlights: [
                "Role-based Admin, Teacher, and Student portals with Supabase Row-Level Security",
                "QR / barcode scanning workflow for quick daily classroom attendance",
                "Fee tracking ledger with payment history and status reporting",
                "Automated PDF generation for ID cards, admit cards, and marksheets"
            ],
            stack: ["Next.js", "Supabase", "Android", "QR Scanning", "PDF Generation"],
            liveUrl: "https://school-management-eight-alpha.vercel.app",
            repoUrl: "https://github.com/saifur-X/school-management"
        },
        meal: {
            kicker: "02 / Web App",
            title: "Florida Residency (Meal)",
            image: "assets/project-meal.jpg",
            alt: "Smartphone displaying minimal meal calendar ledger beside folded paper receipt",
            desc: "A bilingual (English & Bengali) single-file mess and hostel meal ledger backed by Supabase. Built so residents can toggle daily meals cleanly on mobile while managers track deposits, cutoffs, and receipts transparently.",
            highlights: [
                "Full English and Bengali bilingual interface tailored for local hostel residents",
                "Automated IST cutoff timers preventing late accidental meal edits",
                "Member wallets with dynamic UPI QR payment codes and OCR UTR parsing",
                "Instant client-side receipt generation using jsPDF"
            ],
            stack: ["Supabase", "Tesseract.js", "jsPDF", "UPI QR", "EN / BN UI"],
            liveUrl: "https://mess-saifur-x.vercel.app",
            repoUrl: null
        },
        covergen: {
            kicker: "03 / Tool",
            title: "WB College Front Page Generator",
            image: "assets/project-covergen.jpg",
            alt: "Layered archival ivory A4 cover sheets with fountain pen and brass ruler",
            desc: "An academic project cover-page builder designed specifically for West Bengal university formatting (MAKAUT, CU, KU). Eliminates repetitive Word layout headaches by producing sharp, print-ready cover sheets straight in the browser.",
            highlights: [
                "Preset institutional emblems and structured academic field layouts",
                "Customizable borders, typography hierarchy, and accent color themes",
                "Automatic browser persistence via localStorage so drafts are never lost",
                "Crisp vector PDF export calibrated for standard A4 printing"
            ],
            stack: ["HTML5", "CSS3", "LocalStorage", "Vector PDF"],
            liveUrl: null,
            repoUrl: null
        },
        resume: {
            kicker: "04 / Tool",
            title: "ProResume Builder",
            image: "assets/project-resume.jpg",
            alt: "Minimal ivory resume sheet on walnut clipboard over warm limestone",
            desc: "A single-file, zero-dependency resume authoring web application focused on clean typographic restraint and reliable A4 print fidelity without forcing account sign-ups or paid PDF exports.",
            highlights: [
                "Multiple curated resume templates with live A4 pagination preview",
                "Portable JSON export and import for easy version backups",
                "Zero external backend required — all editing runs privately on-device",
                "Clean print-ready vector PDF output via tailored A4 print CSS"
            ],
            stack: ["Vanilla JS", "A4 Print CSS", "JSON Backup", "Vector PDF"],
            liveUrl: null,
            repoUrl: null
        },
        wordbox: {
            kicker: "05 / Games & Bots",
            title: "Word Box — Word Battle",
            image: "assets/project-wordbox.jpg",
            alt: "Ceramic ivory, charcoal, and terracotta tiles arranged in a geometric word grid",
            desc: "A two-player online and local grid word-battle web game built around snappy turn feedback, accessible solo play, and bilingual vocabulary learning.",
            highlights: [
                "Real-time two-player online matches powered by WebSocket relays",
                "Local pass-and-play mode for instant offline sessions",
                "Three-tier AI opponent scaling from casual to challenging play",
                "Integrated Bengali word definitions engine for bilingual players"
            ],
            stack: ["JavaScript", "WebSockets", "Game AI", "EN / BN"],
            liveUrl: null,
            repoUrl: null
        },
        photobot: {
            kicker: "06 / Games & Bots",
            title: "Photo-Bot — Telegram Utility",
            image: "assets/project-photobot.jpg",
            alt: "Matte black camera lens beside frosted glass plates and terracotta metal ring",
            desc: "A Python-based Telegram bot designed for students and applicants who constantly need exam-form photos compressed to exact kilobyte limits directly from their phones.",
            highlights: [
                "Exact-KB binary-search image resizing tuned for portal upload limits",
                "In-memory JPG, PNG, and PDF conversion without temporary disk clutter",
                "Automated cropping helpers paired with SQLite user state management",
                "Integrated UPI subscription verification workflow"
            ],
            stack: ["Python", "Pillow", "SQLite", "Telegram Bot API"],
            liveUrl: null,
            repoUrl: "https://github.com/saifur-X/Photo-bot"
        }
    };

    /* ----------------------------------------------------------------------
       Toast Notification Helper
       ---------------------------------------------------------------------- */
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toastEl.classList.remove("is-visible");
        }, 2600);
    }

    /* ----------------------------------------------------------------------
       1. Mobile Drawer Navigation
       ---------------------------------------------------------------------- */
    const menuBtn = document.getElementById("menuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");

    function closeMobileDrawer() {
        if (!mobileDrawer || !menuBtn) return;
        mobileDrawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    }

    if (menuBtn && mobileDrawer) {
        menuBtn.addEventListener("click", () => {
            const isOpen = mobileDrawer.classList.toggle("open");
            menuBtn.setAttribute("aria-expanded", String(isOpen));
        });
    }

    /* ----------------------------------------------------------------------
       2. Header Scrolled State & Scroll Progress Indicator (rAF-throttled)
       ---------------------------------------------------------------------- */
    const siteHeader = document.getElementById("siteHeader");
    const scrollProgressBar = document.getElementById("scrollProgress");
    let scrollTicking = false;

    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (scrollProgressBar) {
            scrollProgressBar.style.transform = `scaleX(${progress})`;
        }
        if (siteHeader) {
            siteHeader.classList.toggle("is-scrolled", scrollTop > 12);
        }
        scrollTicking = false;
    }

    window.addEventListener("scroll", () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateScrollUI);
            scrollTicking = true;
        }
    }, { passive: true });
    updateScrollUI();

    /* ----------------------------------------------------------------------
       3. Active Section Highlight (IntersectionObserver)
       ---------------------------------------------------------------------- */
    const trackedSections = document.querySelectorAll("#portfolioView section[id]");
    const navSectionLinks = document.querySelectorAll("a[data-section]");

    function setActiveNav(sectionId) {
        navSectionLinks.forEach((link) => {
            link.classList.toggle("is-current", link.dataset.section === sectionId);
        });
    }

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveNav(entry.target.id === "top" ? "" : entry.target.id);
                }
            });
        }, {
            rootMargin: "-32% 0px -56% 0px",
            threshold: 0
        });
        trackedSections.forEach((sec) => sectionObserver.observe(sec));
    }

    /* ----------------------------------------------------------------------
       4. Scroll Reveal (IntersectionObserver)
       ---------------------------------------------------------------------- */
    const revealNodes = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
            });
        }, {
            threshold: 0.08,
            rootMargin: "0px 0px -32px 0px"
        });
        revealNodes.forEach((node) => revealObserver.observe(node));
    } else {
        revealNodes.forEach((node) => node.classList.add("is-visible"));
    }

    /* ----------------------------------------------------------------------
       5. Selected Work Category Filter
       ---------------------------------------------------------------------- */
    const filterTabs = document.querySelectorAll("#work .filter-tab");
    const projectItems = Array.from(document.querySelectorAll(".project-item"));
    const featuredList = document.getElementById("featuredList");
    const archiveGrid = document.getElementById("archiveGrid");
    let filterTimer = null;

    function applyProjectFilter(selected) {
        let featuredVisible = 0;
        let archiveVisible = 0;
        let animIdx = 0;

        projectItems.forEach((item) => {
            const matches = selected === "all" || item.dataset.category === selected;
            item.classList.remove("is-filtering-out");
            item.hidden = !matches;

            if (matches) {
                if (item.closest("#featuredList")) featuredVisible += 1;
                if (item.closest("#archiveGrid")) archiveVisible += 1;

                item.classList.add("is-visible");
                if (!prefersReducedMotion) {
                    item.style.setProperty("--filter-delay", `${Math.min(animIdx * 60, 240)}ms`);
                    void item.offsetWidth;
                    item.classList.add("is-filtering-in");
                }
                animIdx += 1;
            }
        });

        if (featuredList) featuredList.hidden = featuredVisible === 0;
        if (archiveGrid) archiveGrid.hidden = archiveVisible === 0;
    }

    filterTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            if (tab.classList.contains("is-active")) return;
            const selected = tab.dataset.filter;

            filterTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle("is-active", active);
                t.setAttribute("aria-selected", String(active));
            });

            clearTimeout(filterTimer);

            if (prefersReducedMotion) {
                applyProjectFilter(selected);
                return;
            }

            projectItems.forEach((item) => {
                item.classList.remove("is-filtering-in");
                if (!item.hidden) item.classList.add("is-filtering-out");
            });

            filterTimer = window.setTimeout(() => applyProjectFilter(selected), 150);
        });
    });

    /* ----------------------------------------------------------------------
       6. Project Detail Slide-Over Drawer
       ---------------------------------------------------------------------- */
    const drawer = document.getElementById("projectDrawer");
    const backdrop = document.getElementById("drawerBackdrop");
    const drawerCloseBtn = document.getElementById("drawerCloseBtn");
    const drawerKicker = document.getElementById("drawerKicker");
    const drawerImage = document.getElementById("drawerImage");
    const drawerTitle = document.getElementById("drawerTitle");
    const drawerDesc = document.getElementById("drawerDesc");
    const drawerHighlights = document.getElementById("drawerHighlights");
    const drawerStack = document.getElementById("drawerStack");
    const drawerActions = document.getElementById("drawerActions");
    let lastFocusedBeforeDrawer = null;

    function openProjectDrawer(projectId) {
        const data = PROJECTS[projectId];
        if (!data || !drawer) return;

        lastFocusedBeforeDrawer = document.activeElement;
        drawerKicker.textContent = data.kicker;
        drawerImage.src = data.image;
        drawerImage.alt = data.alt;
        drawerTitle.textContent = data.title;
        drawerDesc.textContent = data.desc;

        drawerHighlights.replaceChildren();
        data.highlights.forEach((text) => {
            const li = document.createElement("li");
            li.textContent = text;
            drawerHighlights.append(li);
        });

        drawerStack.replaceChildren();
        data.stack.forEach((tech) => {
            const li = document.createElement("li");
            li.textContent = tech;
            drawerStack.append(li);
        });

        drawerActions.replaceChildren();
        if (data.liveUrl) {
            const liveLink = document.createElement("a");
            liveLink.href = data.liveUrl;
            liveLink.target = "_blank";
            liveLink.rel = "noopener noreferrer";
            liveLink.className = "btn btn-accent btn-sm";
            liveLink.innerHTML = 'Live Demo <span class="arrow-tr" aria-hidden="true">&nearr;</span>';
            drawerActions.append(liveLink);
        }
        if (data.repoUrl) {
            const repoLink = document.createElement("a");
            repoLink.href = data.repoUrl;
            repoLink.target = "_blank";
            repoLink.rel = "noopener noreferrer";
            repoLink.className = "btn btn-outline btn-sm";
            repoLink.innerHTML = 'GitHub Repo <span class="arrow-tr" aria-hidden="true">&nearr;</span>';
            drawerActions.append(repoLink);
        }
        if (!data.liveUrl && !data.repoUrl) {
            const note = document.createElement("span");
            note.className = "pending-note";
            note.textContent = "Public repository and live URL ready to attach.";
            drawerActions.append(note);
        }

        drawer.classList.add("is-open");
        backdrop.classList.add("is-open");
        drawer.setAttribute("aria-hidden", "false");
        backdrop.setAttribute("aria-hidden", "false");
        document.body.classList.add("drawer-open");
        drawerCloseBtn.focus();
    }

    function closeProjectDrawer() {
        if (!drawer || !drawer.classList.contains("is-open")) return;
        drawer.classList.remove("is-open");
        backdrop.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        backdrop.setAttribute("aria-hidden", "true");
        document.body.classList.remove("drawer-open");
        if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === "function") {
            lastFocusedBeforeDrawer.focus();
        }
    }

    document.querySelectorAll("[data-open-project]").forEach((btn) => {
        btn.addEventListener("click", () => openProjectDrawer(btn.dataset.openProject));
    });

    if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", closeProjectDrawer);
    if (backdrop) backdrop.addEventListener("click", closeProjectDrawer);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeProjectDrawer();
            closeMobileDrawer();
        }
    });

    /* ----------------------------------------------------------------------
       7. One-Click Copy Email
       ---------------------------------------------------------------------- */
    const copyEmailBtn = document.getElementById("copyEmailBtn");
    const copyStatus = document.getElementById("copyStatus");
    const EMAIL_ADDRESS = "saifurrahaman.me@gmail.com";
    let copyTimer = null;

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(EMAIL_ADDRESS);
            } catch {
                const ta = document.createElement("textarea");
                ta.value = EMAIL_ADDRESS;
                ta.setAttribute("readonly", "");
                ta.style.position = "absolute";
                ta.style.left = "-9999px";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }

            copyEmailBtn.textContent = "Copied";
            if (copyStatus) copyStatus.textContent = "Copied to clipboard.";
            showToast("Email copied: " + EMAIL_ADDRESS);
            clearTimeout(copyTimer);
            copyTimer = window.setTimeout(() => {
                copyEmailBtn.textContent = "Copy email";
                if (copyStatus) copyStatus.textContent = "";
            }, 2400);
        });
    }

    /* ----------------------------------------------------------------------
       8. Private Supabase Workspace (Preserves original backend & schema)
       ---------------------------------------------------------------------- */
    const SUPABASE_URL = "https://ryhoszohxvrerafpojog.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_3ISFf9omawJHdOkPDQ4RPg_7aRgF8AW";

    const portfolioView = document.getElementById("portfolioView");
    const authView = document.getElementById("authView");
    const workspaceView = document.getElementById("workspaceView");
    const openWorkspaceBtn = document.getElementById("openWorkspaceBtn");
    const authForm = document.getElementById("authForm");
    const authMessage = document.getElementById("authMessage");
    const taskMessage = document.getElementById("taskMessage");
    const taskList = document.getElementById("taskList");
    const authSubmit = document.getElementById("authSubmit");
    const taskSearchInput = document.getElementById("taskSearchInput");
    const taskFilterBtns = document.querySelectorAll("[data-task-filter]");

    let isSignUp = false;
    let supabaseClient = null;
    let currentUser = null;
    let cachedTasks = [];
    let taskFilter = "all";
    let taskSearchQuery = "";
    let editingTaskId = null;
    let confirmDeleteId = null;

    function initSupabase() {
        if (supabaseClient) return supabaseClient;
        if (window.supabase && SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20) {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
        return supabaseClient;
    }

    function setWorkspaceDot(active) {
        if (openWorkspaceBtn) {
            openWorkspaceBtn.classList.toggle("has-session", Boolean(active));
        }
    }

    function setStatus(el, msg, isError = false) {
        if (!el) return;
        el.textContent = msg;
        el.classList.toggle("is-error", isError);
    }

    function setView(view) {
        portfolioView.classList.toggle("view-hidden", view !== "site");
        authView.classList.toggle("view-hidden", view !== "auth");
        workspaceView.classList.toggle("view-hidden", view !== "workspace");
        closeMobileDrawer();
        closeProjectDrawer();
        if (view !== "site") {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
            setActiveNav("");
        }
        window.requestAnimationFrame(updateScrollUI);
    }

    document.querySelectorAll(".nav-site-link").forEach((link) => {
        link.addEventListener("click", () => setView("site"));
    });

    function openAuth() {
        setView("auth");
        setStatus(authMessage, "");
        document.getElementById("authHeading").textContent = isSignUp ? "Create account" : "Sign in";
        document.getElementById("authSubheading").textContent = isSignUp
            ? "Register a private Supabase account for your workspace."
            : "Authenticate via Supabase to access your synced tasks and notes.";
        authSubmit.textContent = isSignUp ? "Create Account" : "Sign In";
        document.getElementById("authSwitchText").textContent = isSignUp ? "Already registered?" : "Need an account?";
        document.getElementById("authSwitch").textContent = isSignUp ? "Sign in" : "Create account";
        document.getElementById("authPassword").autocomplete = isSignUp ? "new-password" : "current-password";
    }

    if (openWorkspaceBtn) {
        openWorkspaceBtn.addEventListener("click", async () => {
            const client = initSupabase();
            if (client) {
                try {
                    const { data } = await client.auth.getSession();
                    if (data.session) {
                        currentUser = data.session.user;
                        setWorkspaceDot(true);
                        await showWorkspace();
                        return;
                    }
                } catch {
                    // Fall through to auth view
                }
            }
            openAuth();
        });
    }

    document.getElementById("backToSiteBtn").addEventListener("click", () => setView("site"));
    document.getElementById("workspaceBackBtn").addEventListener("click", () => setView("site"));

    document.getElementById("authSwitch").addEventListener("click", (e) => {
        e.preventDefault();
        isSignUp = !isSignUp;
        openAuth();
    });

    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const client = initSupabase();
        if (!client) {
            setStatus(authMessage, "Supabase library failed to load. Check your connection.", true);
            return;
        }
        const email = document.getElementById("authEmail").value.trim();
        const password = document.getElementById("authPassword").value;
        authSubmit.disabled = true;
        authSubmit.textContent = "Please wait...";
        setStatus(authMessage, "");
        try {
            const result = isSignUp
                ? await client.auth.signUp({ email, password })
                : await client.auth.signInWithPassword({ email, password });
            if (result.error) throw result.error;
            if (isSignUp && !result.data.session) {
                setStatus(authMessage, "Account created. Confirm your email, then sign in.");
            } else {
                currentUser = result.data.user || result.data.session?.user;
                setWorkspaceDot(true);
                await showWorkspace();
            }
        } catch (err) {
            setStatus(authMessage, err.message || "Authentication failed.", true);
        } finally {
            authSubmit.disabled = false;
            authSubmit.textContent = isSignUp ? "Create Account" : "Sign In";
        }
    });

    async function showWorkspace() {
        const client = initSupabase();
        if (!currentUser && client) {
            const { data } = await client.auth.getUser();
            currentUser = data.user;
        }
        if (!currentUser) {
            openAuth();
            return;
        }
        document.getElementById("currentUserEmail").textContent = currentUser.email || "Authenticated";
        setView("workspace");
        await loadTasks();
    }

    document.getElementById("logoutBtn").addEventListener("click", async () => {
        const client = initSupabase();
        if (client) await client.auth.signOut();
        currentUser = null;
        cachedTasks = [];
        setWorkspaceDot(false);
        showToast("Signed out.");
        setView("site");
    });

    function formatTaskDate(iso) {
        if (!iso) return "";
        try {
            return new Intl.DateTimeFormat(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric"
            }).format(new Date(iso));
        } catch {
            return "";
        }
    }

    function renderTaskStats(tasks) {
        const total = tasks.length;
        const done = tasks.filter((t) => t.is_done).length;
        document.getElementById("statTotal").textContent = total;
        document.getElementById("statDone").textContent = done;
        document.getElementById("statPending").textContent = total - done;
    }

    function renderTasks() {
        renderTaskStats(cachedTasks);
        const query = taskSearchQuery.trim().toLowerCase();
        const filtered = cachedTasks.filter((task) => {
            if (taskFilter === "open" && task.is_done) return false;
            if (taskFilter === "done" && !task.is_done) return false;
            if (query) {
                const hay = `${task.title || ""} ${task.notes || ""}`.toLowerCase();
                return hay.includes(query);
            }
            return true;
        });

        taskList.replaceChildren();
        if (!filtered.length) {
            const empty = document.createElement("p");
            empty.className = "ws-empty";
            empty.textContent = cachedTasks.length
                ? "No tasks match the current filter."
                : "No tasks yet. Add your first task above.";
            taskList.append(empty);
            return;
        }

        filtered.forEach((task) => {
            const item = document.createElement("div");
            item.className = "task-item" + (task.is_done ? " done" : "");

            if (editingTaskId === task.id) {
                const form = document.createElement("form");
                form.className = "task-edit-form";

                const titleInput = document.createElement("input");
                titleInput.className = "field-input";
                titleInput.value = task.title || "";
                titleInput.maxLength = 180;
                titleInput.required = true;
                titleInput.setAttribute("aria-label", "Edit task title");

                const notesInput = document.createElement("textarea");
                notesInput.className = "field-input field-textarea";
                notesInput.rows = 2;
                notesInput.value = task.notes || "";
                notesInput.maxLength = 3000;
                notesInput.setAttribute("aria-label", "Edit task notes");

                const btnRow = document.createElement("div");
                btnRow.className = "task-edit-buttons";

                const saveBtn = document.createElement("button");
                saveBtn.type = "submit";
                saveBtn.className = "btn btn-accent btn-sm";
                saveBtn.textContent = "Save";

                const cancelBtn = document.createElement("button");
                cancelBtn.type = "button";
                cancelBtn.className = "btn btn-outline btn-sm";
                cancelBtn.textContent = "Cancel";
                cancelBtn.addEventListener("click", () => {
                    editingTaskId = null;
                    renderTasks();
                });

                btnRow.append(saveBtn, cancelBtn);
                form.append(titleInput, notesInput, btnRow);

                form.addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const newTitle = titleInput.value.trim();
                    if (!newTitle) return;
                    editingTaskId = null;
                    await updateTask(task.id, { title: newTitle, notes: notesInput.value.trim() });
                    showToast("Task updated.");
                });

                item.append(form);
                taskList.append(item);
                return;
            }

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-check";
            checkbox.checked = Boolean(task.is_done);
            checkbox.setAttribute("aria-label", "Mark task complete");
            checkbox.addEventListener("change", () => updateTask(task.id, { is_done: checkbox.checked }));

            const body = document.createElement("div");
            body.className = "task-body";

            const title = document.createElement("strong");
            title.className = "task-title-text";
            title.textContent = task.title;
            body.append(title);

            if (task.notes) {
                const notes = document.createElement("p");
                notes.className = "task-notes-text";
                notes.textContent = task.notes;
                body.append(notes);
            }

            const dateStr = formatTaskDate(task.created_at);
            if (dateStr) {
                const dateEl = document.createElement("span");
                dateEl.className = "task-meta-date";
                dateEl.textContent = dateStr;
                body.append(dateEl);
            }

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "task-action-btn";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => {
                editingTaskId = task.id;
                confirmDeleteId = null;
                renderTasks();
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            const isConfirm = confirmDeleteId === task.id;
            delBtn.className = "task-action-btn" + (isConfirm ? " is-confirm" : "");
            delBtn.textContent = isConfirm ? "Confirm?" : "Delete";
            delBtn.addEventListener("click", async () => {
                if (confirmDeleteId !== task.id) {
                    confirmDeleteId = task.id;
                    renderTasks();
                    return;
                }
                confirmDeleteId = null;
                await deleteTask(task.id);
            });

            actions.append(editBtn, delBtn);
            item.append(checkbox, body, actions);
            taskList.append(item);
        });
    }

    taskFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            taskFilter = btn.dataset.taskFilter;
            taskFilterBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("is-active", active);
                b.setAttribute("aria-selected", String(active));
            });
            renderTasks();
        });
    });

    if (taskSearchInput) {
        taskSearchInput.addEventListener("input", (e) => {
            taskSearchQuery = e.target.value;
            renderTasks();
        });
    }

    async function loadTasks() {
        const client = initSupabase();
        if (!client || !currentUser) return;
        taskList.innerHTML = '<p class="ws-empty">Loading tasks...</p>';
        const { data, error } = await client
            .from("personal_tasks")
            .select("id,title,notes,is_done,created_at")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false });

        if (error) {
            setStatus(taskMessage, error.message, true);
            taskList.innerHTML = "";
            return;
        }

        setStatus(taskMessage, "");
        cachedTasks = data || [];
        renderTasks();
    }

    document.getElementById("taskForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const client = initSupabase();
        if (!client || !currentUser) return;
        const title = document.getElementById("taskTitle").value.trim();
        const notes = document.getElementById("taskNotes").value.trim();
        if (!title) return;

        const { error } = await client.from("personal_tasks").insert({
            user_id: currentUser.id,
            title,
            notes,
            is_done: false
        });

        if (error) {
            setStatus(taskMessage, error.message, true);
            return;
        }
        e.target.reset();
        setStatus(taskMessage, "Task saved.");
        showToast("Task added.");
        await loadTasks();
    });

    async function updateTask(id, changes) {
        const client = initSupabase();
        if (!client || !currentUser) return;
        const { error } = await client
            .from("personal_tasks")
            .update(changes)
            .eq("id", id)
            .eq("user_id", currentUser.id);
        if (error) setStatus(taskMessage, error.message, true);
        await loadTasks();
    }

    async function deleteTask(id) {
        const client = initSupabase();
        if (!client || !currentUser) return;
        const { error } = await client
            .from("personal_tasks")
            .delete()
            .eq("id", id)
            .eq("user_id", currentUser.id);
        if (error) {
            setStatus(taskMessage, error.message, true);
        } else {
            setStatus(taskMessage, "Task deleted.");
            showToast("Task deleted.");
        }
        await loadTasks();
    }

    window.addEventListener("load", async () => {
        const client = initSupabase();
        if (!client) return;
        try {
            const { data } = await client.auth.getSession();
            if (data.session) {
                currentUser = data.session.user;
                setWorkspaceDot(true);
            }
            client.auth.onAuthStateChange((_event, session) => {
                currentUser = session?.user || null;
                setWorkspaceDot(Boolean(currentUser));
            });
        } catch {
            // Silent when offline
        }
    });
})();
