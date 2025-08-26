// ==UserScript==
// @name         Odoo 8 Sidebar Toggle (Debajo del logo real)
// @namespace    http://tampermonkey.net/
// @version      1.4
// @description  Hamburguesa para mostrar el sideBar
// @author       Luis
// @match        http://127.0.0.1:8069/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement("style");
    style.innerHTML = `
        .oe_leftbar .oe_logo img {
            max-height: 35px !important;
            height: 35px !important;
            width: auto !important;
            object-fit: contain;
            margin: 0;
            padding: 0;
            display: block;
        }
        .oe_view_manager_header_row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            width: 100%;
        }
        #sidebar_toggle_app_container {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            margin: 0 24px 0 40px; /* más espacio a la izquierda */
            padding: 0;
            width: auto !important;
            min-width: 0 !important;
            max-width: none !important;
            box-sizing: border-box;
        }
        #sidebar_toggle_app_container .oe_logo {
            margin: 0;
            padding: 0;
            height: 60px;
            width: 60px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        #sidebar_toggle_app_container .oe_logo img {
            height: 56px !important;
            width: 56px !important;
            max-width: 56px !important;
            min-width: 56px !important;
            object-fit: contain;
            display: block;
        }
        #toggle_sidebar_app {
            width: 48px !important;
            height: 48px !important;
            min-width: 48px !important;
            min-height: 48px !important;
            max-width: 48px !important;
            max-height: 48px !important;
            font-size: 22px !important;
            margin: 0 0 0 32px !important; /* más espacio entre imagen y botón */
            border-radius: 8px !important;
            display: block !important;
            background: #7c7bad !important;
            color: #ffffff !important;
            border: none !important;
            text-align: center !important;
            cursor: pointer !important;
            padding: 5px !important;
        }
        .oe_view_manager_header a[href*="company"] {
            display: none !important;
        }
    `;
    document.head.appendChild(style);

    let collapsed = localStorage.getItem("odoo_sidebar_collapsed") === "true";

    function setSidebarState(state, sidebar, appContainer) {
        collapsed = state;
        localStorage.setItem("odoo_sidebar_collapsed", collapsed ? "true" : "false");
        sidebar.style.display = collapsed ? "none" : "table-cell";
        appContainer.style.display = collapsed ? "block" : "none";

        const earlyStyle = document.getElementById("odoo_sidebar_early_style");
        if (earlyStyle) {
            if (!collapsed) {
                earlyStyle.parentNode.removeChild(earlyStyle);
            }
        }
    }

    function addToggle() {
        var oldAppContainer = document.getElementById("sidebar_toggle_app_container");
        if (oldAppContainer && oldAppContainer.parentNode) {
            oldAppContainer.parentNode.removeChild(oldAppContainer);
        }

        var sidebar = document.querySelector("td.oe_leftbar");
        if (!sidebar) return;

        var logo = sidebar.querySelector(".oe_logo");
        if (!logo) return;

        var oldSidebarBtn = document.getElementById("toggle_sidebar");
        if (oldSidebarBtn && oldSidebarBtn.parentNode) {
            oldSidebarBtn.parentNode.removeChild(oldSidebarBtn);
        }

        var btn = document.createElement("button");
        btn.innerHTML = "☰";
        btn.id = "toggle_sidebar";
        btn.style.background = "#7c7bad";
        btn.style.color = "#ffffff";
        btn.style.border = "none";
        btn.style.width = "100%";
        btn.style.padding = "5px";
        btn.style.fontSize = "15px";
        btn.style.cursor = "pointer";
        btn.style.textAlign = "center";
        btn.style.display = "block";
        btn.style.marginTop = "0";
        btn.style.borderRadius = "0";

        logo.parentNode.insertBefore(btn, logo.nextSibling);

        var appLogo = logo.cloneNode(true);
        if (appLogo.querySelector('img')) {
            appLogo.querySelector('img').removeAttribute('style');
        }
        var appBtn = btn.cloneNode(true);
        appBtn.id = "toggle_sidebar_app";
        appBtn.removeAttribute("style");

        var appContainer = document.createElement("div");
        appContainer.id = "sidebar_toggle_app_container";
        appContainer.style.display = "none";
        appContainer.appendChild(appLogo);
        appContainer.appendChild(appBtn);

        var appTd = document.querySelector("td.oe_application");
        var header = appTd && appTd.querySelector(".oe_view_manager_header");
        var prev = header && header.parentNode.querySelector("#sidebar_toggle_app_container");
        if (prev) prev.remove();

        let headerRow;
        if (header && header.parentNode) {
            if (header.parentNode.classList.contains('oe_view_manager_header_row')) {
                headerRow = header.parentNode;
            } else {
                headerRow = document.createElement('div');
                headerRow.className = 'oe_view_manager_header_row';
                header.parentNode.insertBefore(headerRow, header);
                headerRow.appendChild(header);
            }
        }

        if (window._odoo_last_header !== header) {
            collapsed = false;
            localStorage.setItem("odoo_sidebar_collapsed", "false");
            window._odoo_last_header = header;
        }

        if (!collapsed) {
            sidebar.style.display = "table-cell";
            btn.onclick = function() {
                setSidebarState(true, sidebar, appContainer);
                var appTd = document.querySelector("td.oe_application");
                var header = appTd && appTd.querySelector(".oe_view_manager_header");
                if (header && !header.querySelector("#sidebar_toggle_app_container")) {
                    header.insertBefore(appContainer, header.firstChild);
                    header.style.position = "relative";
                }
            };
            return;
        }

        if (header && collapsed && headerRow) {
            headerRow.insertBefore(appContainer, headerRow.firstChild);
        }

        setSidebarState(collapsed, sidebar, appContainer);

        appBtn.onclick = function() {
            setSidebarState(false, sidebar, appContainer);
            if (appContainer.parentNode) {
                appContainer.parentNode.removeChild(appContainer);
            }
        };
    }

    // --- Parche visual inmediato para evitar parpadeo ---
    if (localStorage.getItem("odoo_sidebar_collapsed") === "true") {
        const earlyStyle = document.createElement("style");
        earlyStyle.id = "odoo_sidebar_early_style";
        earlyStyle.innerHTML = `
            td.oe_leftbar { display: none !important; }
            #sidebar_toggle_app_container { display: block !important; }
        `;
        document.head.appendChild(earlyStyle);
    }

    // Reintentar cada 2s porque Odoo carga dinámicamente
    setInterval(addToggle, 2000);

})();