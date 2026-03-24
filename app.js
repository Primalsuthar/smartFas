// app.js
import menuItems from "./json/options.js";

const sidebar = document.getElementById("sidebar");

function renderSidebar(items) {
  const ul = document.createElement("ul");
  ul.className = "list-unstyled p-2";

  items.forEach(item => {
    const li = document.createElement("li");
    li.className = "mb-1 ml-3 sidebaritems";
    li.style.cursor = "pointer";

    const icon = `<i class="${item.icon} mr-2"></i>`;
    const chilicon = `<i class="${item.childicon} mr-2 changeicon"></i>`;
    li.innerHTML = `${icon || ''} ${item.title} ${chilicon || ''}`;

    if (item.path) {
      li.onclick = (e) => {
        e.stopPropagation();
        loadPage(item.path);
        document.querySelectorAll('.sidebaritems').forEach(el => el.classList.remove('active-item'));
        document.querySelectorAll('.collapsible li').forEach(el => el.classList.remove('active-item'));
        li.classList.add('active-item');

        // Close all open submenus
        const allSubmenus = sidebar.querySelectorAll("ul.collapsible");
        allSubmenus.forEach(ul => {
          ul.classList.remove("open");
          const icon = ul.parentElement.querySelector(".changeicon");
          icon?.classList.remove("rotate");
        });
      };
    }

    if (item.child && Array.isArray(item.child)) {
      const childUl = document.createElement("ul");
      childUl.className = "list-unstyled collapsible";

      item.child.forEach(child => {
        const childLi = document.createElement("li");
        childLi.className = "ml-3 childli";
        childLi.style.cursor = "pointer";

        const childIcon = `<i class="${child.childicon}"></i>`;
        childLi.innerHTML = `${childIcon || ''} ${child.childtitle}`;

        if (child.path) {
          childLi.onclick = (e) => {
            e.stopPropagation();
            loadPage(child.path);
            document.querySelectorAll('.sidebaritems').forEach(el => el.classList.remove('active-item'));
            document.querySelectorAll('.collapsible li').forEach(el => el.classList.remove('active-item'));
            childLi.classList.add('active-item');
          };
        }

        childUl.appendChild(childLi);
      });

      li.appendChild(childUl);

      li.addEventListener("click", (e) => {
        e.stopPropagation();
        const allSubmenus = sidebar.querySelectorAll("ul.collapsible");
        allSubmenus.forEach(ul => {
          if (ul !== childUl) {
            ul.classList.remove("open");
            const icon = ul.parentElement.querySelector(".changeicon");
            icon?.classList.remove("rotate");
          }
        });
        childUl.classList.toggle("open");
        const icon = li.querySelector(".changeicon");
        icon?.classList.toggle("rotate");
      });
    }

    ul.appendChild(li);
  });

  sidebar.appendChild(ul);
}
function loadPage(pagePath) {
  fetch(pagePath)
    .then(res => res.text())
    .then(html => {
      const outlet = document.getElementById("outlet");
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = html;

      const scripts = tempDiv.querySelectorAll("script");
      scripts.forEach(s => s.remove());
      outlet.innerHTML = tempDiv.innerHTML;

      let pending = scripts.length;
      if (pending === 0) {
        runInit(pagePath);
        return;
      }

      scripts.forEach(script => {
        const newScript = document.createElement("script");

        if (script.type) newScript.type = script.type;

        if (script.src) {
          newScript.src = script.src;
          newScript.onload = () => {
            pending--;
            if (pending === 0) runInit(pagePath);
          };
        } else {
          newScript.textContent = script.textContent;
          pending--; // Still reduce count, but run after all others
          // But don’t run inline immediately! Queue it.
        }

        document.body.appendChild(newScript);
      });

      // Add a tiny delay to allow script insertion and loading
      const checkDone = setInterval(() => {
        if (pending <= 0) {
          clearInterval(checkDone);
          runInit(pagePath);
        }
      }, 20);
    })
    .catch(err => {
      console.error(`Error loading ${pagePath}:`, err);
      document.getElementById("outlet").innerHTML = `<p class="p-4 text-danger">Failed to load page: ${pagePath}</p>`;
    });
}


function runInit(pagePath) {
  console.log("🟢 Running page init:", pagePath);
  setTimeout(() => {
    if (pagePath.includes("coustomermaster") && typeof initCustomerMaster === "function") {
      initCustomerMaster();
    }
    if (pagePath.includes("dailytransation") && typeof initDailyTransaction === "function") {
      initDailyTransaction();
    }
    if (pagePath.includes("account") && typeof initAccountMaster === "function") {
  initAccountMaster();
}
if (pagePath.includes("viewTransaction") && typeof initviewTransaction === "function") {
  initviewTransaction();
}

if (pagePath.includes("loan") && typeof initLoan === "function") {
  initLoan();
}
if (pagePath.includes("report") && typeof initReport === "function") {
  initReport();
}
if (pagePath.includes("general") && typeof initGeneral === "function") {
  initGeneral();
}

  }, 50);
}

export default loadPage;

function loadScript(scriptPath) {
  const script = document.createElement("script");
  script.src = scriptPath + "?t=" + new Date().getTime();
  script.dataset.dynamic = "true";
  document.body.appendChild(script);
}

// On page load, build sidebar and show dashboard
document.addEventListener("DOMContentLoaded", () => {
  renderSidebar(menuItems);
  loadPage("/pages/dashboard.html");
});
