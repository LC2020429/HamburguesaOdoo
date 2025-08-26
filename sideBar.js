// ==UserScript==
// @name         Odoo 8 Sidebar Toggle (Debajo del logo real)
// @namespace    http://tampermonkey.net/
// @version      1.4
// @description  Hamburguesa para mostrar el sideBar
// @author       Luis
// @match        http://127.0.0.1:8069/*
// @grant        none
// ==/UserScript==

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
            width: auto !important;
        }
    `;
    document.head.appendChild(style);

    function addToggle() {
        if (document.getElementById("toggle_sidebar")) return;

        var sidebar = document.querySelector("td.oe_leftbar");
        if (!sidebar) return;

        var logo = sidebar.querySelector(".oe_logo");
        if (!logo) return;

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
        var collapsed = false;

        btn.addEventListener("click", function() {
            collapsed = !collapsed;

            var siblings = Array.from(sidebar.children[0].children);
            siblings.forEach(function(el) {
                if (el !== logo && el !== btn) {
                    if (collapsed) {
                        el.style.visibility = "hidden";
                        el.style.height = "0";
                        el.style.overflow = "hidden";
                    } else {
                        el.style.visibility = "";
                        el.style.height = "";
                        el.style.overflow = "";
                    }
                }
            });

            if (collapsed) {
                sidebar.style.width = "0";
                sidebar.style.minWidth = "0";
                sidebar.style.background = "none";
                sidebar.style.borderRight = "none"; 
                logo.style.background = "#f0eeee";

                var mainContent = document.querySelector("td.oe_application");
                if (mainContent) {
                    mainContent.style.width = "100%";
                    mainContent.style.maxWidth = "100%";
                }
                var mainTable = sidebar.closest("table");
                if (mainTable) {
                    mainTable.style.width = "100%";
                }
            } else {
                sidebar.style.width = "";
                sidebar.style.minWidth = "";
                sidebar.style.background = "";
                sidebar.style.borderRight = "none"; 
                logo.style.background = "";
                var mainContent = document.querySelector("td.oe_application");
                if (mainContent) {
                    mainContent.style.width = "";
                    mainContent.style.maxWidth = "";
                }
                var mainTable = sidebar.closest("table");
                if (mainTable) {
                    mainTable.style.width = "";
                }
            }
        });
    }

    // Reintentar cada 2s porque Odoo carga dinámicamente
    setInterval(addToggle, 2000);

})();

// esta version no es factible por la arquitectura de Odoo ya que el contenido en las tablas tr y td ocupan el mismo espacio
// por lo tanto no se puede ocultar el contenido de la tabla sin afectar el diseño y hace que aunqeu no se muestre el espacio sigue ocupando el espacio