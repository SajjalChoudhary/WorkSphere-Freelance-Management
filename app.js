// ===== CHART DEFAULTS (dark theme: default grey text was unreadable) =====

if (typeof Chart !== "undefined") {
    Chart.defaults.color = "#AAB4C5";
    Chart.defaults.borderColor = "rgba(255, 255, 255, 0.08)";
    Chart.defaults.font.family = "'Inter', sans-serif";

    // smooth, staggered chart motion (bars grow one after another, lines draw in)
    Chart.defaults.animation = {
        duration: 1400,
        easing: "easeOutQuart",
        delay: ctx => (ctx.type === "data" && ctx.mode === "default") ? ctx.dataIndex * 90 : 0
    };
}


// ===== PAGE LOAD ANIMATIONS =====

if (typeof gsap !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {

    // clearProps keeps GSAP from leaving inline styles that break CSS hover effects
    gsap.from("#dashboardSection .stat-card", {
        y: 30, opacity: 0, scale: 0.97, duration: 1,
        stagger: 0.1, ease: "expo.out", clearProps: "all"
    });

    gsap.from(".logo", { x: -40, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "all" });

    gsap.from(".nav-link", {
        x: -20, opacity: 0, duration: 0.8, stagger: 0.05,
        ease: "expo.out", delay: 0.15, clearProps: "all"
    });

    gsap.from(".welcome-text", { y: -20, opacity: 0, duration: 0.8, ease: "power2.out", clearProps: "all" });

    gsap.from(".topbar-actions", { x: 40, opacity: 0, duration: 0.8, delay: 0.2, ease: "power2.out", clearProps: "all" });
}


// ===== LIVE DASHBOARD CHARTS =====

let projectChartInstance = null;
let earningsChartInstance = null;

function getDashboardMonthlyData() {
    const projectsData = JSON.parse(
        localStorage.getItem("workSphereProjects") || "[]"
    );
    const paymentsData = JSON.parse(
        localStorage.getItem("workSpherePayments") || "[]"
    );

    const months = [];
    const projectCounts = [];
    const earningsTotals = [];
    const monthKeys = [];

    for (let offset = 5; offset >= 0; offset--) {
        const date = new Date();
        date.setDate(1);
        date.setHours(0, 0, 0, 0);
        date.setMonth(date.getMonth() - offset);

        monthKeys.push(
            date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0")
        );
        months.push(date.toLocaleDateString("en-US", { month: "short" }));
        projectCounts.push(0);
        earningsTotals.push(0);
    }

    projectsData.forEach(project => {
        if (!project.createdAt) return;

        const date = new Date(project.createdAt);
        if (Number.isNaN(date.getTime())) return;

        const key = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");
        const index = monthKeys.indexOf(key);

        if (index !== -1) projectCounts[index]++;
    });

    paymentsData.forEach(payment => {
        if (payment.status !== "Completed") return;

        const date = new Date(payment.paymentDate || payment.date || "");
        if (Number.isNaN(date.getTime())) return;

        const key = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");
        const index = monthKeys.indexOf(key);

        if (index !== -1) {
            earningsTotals[index] += Number(payment.amount) || 0;
        }
    });

    return { months, projectCounts, earningsTotals };
}

function updateDashboardCharts() {
    if (typeof Chart === "undefined") return;

    const projectCanvas = document.getElementById("projectChart");
    const earningsCanvas = document.getElementById("earningsChart");
    if (!projectCanvas || !earningsCanvas) return;

    const monthlyData = getDashboardMonthlyData();

    if (projectChartInstance) projectChartInstance.destroy();

    projectChartInstance = new Chart(projectCanvas, {
        type: "bar",
        data: {
            labels: monthlyData.months,
            datasets: [{
                label: "Projects Created",
                data: monthlyData.projectCounts,
                backgroundColor: [
                    "#F08AA6", "#62D6C2", "#7FA8F8",
                    "#FFC164", "#D9A7B5", "#F08AA6"
                ],
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });

    if (earningsChartInstance) earningsChartInstance.destroy();

    earningsChartInstance = new Chart(earningsCanvas, {
        type: "line",
        data: {
            labels: monthlyData.months,
            datasets: [{
                label: "Payments Received",
                data: monthlyData.earningsTotals,
                borderColor: "#62D6C2",
                backgroundColor: "rgba(98, 214, 194, 0.15)",
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 5,
                pointBackgroundColor: "#F08AA6"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

updateDashboardCharts();


// ===== EXPORT REPORTS TO PDF =====

const exportPDFBtn = document.getElementById("exportPDFBtn");

if (exportPDFBtn) {

    exportPDFBtn.addEventListener("click", function() {

        if (!window.jspdf) {
            Swal.fire("Error!", "PDF library not loaded.", "error");
            return;
        }

        const { jsPDF } = window.jspdf;
        if (typeof updateReportsStats === "function") updateReportsStats();
        const doc = new jsPDF();

        // PDF Heading
        doc.setFontSize(22);
        doc.setTextColor(38, 51, 77);
        doc.text("WorkSphere", 20, 20);

        doc.setFontSize(15);
        doc.text("Reports & Analytics", 20, 32);

        // Date
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(
            "Generated: " + new Date().toLocaleDateString(),
            20,
            42
        );

        // Statistics
        doc.setFontSize(14);
        doc.setTextColor(38, 51, 77);
        doc.text("Business Overview", 20, 57);

        doc.setFontSize(11);
        doc.setTextColor(60);

        doc.text(
            "Total Projects: " + reportFilteredProjects.length,
            20, 68
        );

        doc.text(
            "Completed Projects: " +
            reportFilteredProjects.filter(project =>
                (project.status || "").toLowerCase() === "completed"
            ).length,
            20, 77
        );

        doc.text(
            "Total Clients: " + reportFilteredClients.length,
            20, 86
        );

        doc.text(
            "Total Tasks: " + reportFilteredTasks.length,
            20, 95
        );

        // Projects Details
        doc.setFontSize(14);
        doc.setTextColor(38, 51, 77);
        doc.text("Projects Details", 20, 112);

        let y = 123;

        doc.setFontSize(9);
        doc.setTextColor(80);

        reportFilteredProjects.forEach((project, index) => {

            const projectText =
                `${index + 1}. ${project.name} | Client: ${project.client} | Budget: $${project.budget} | Status: ${project.status}`;

            const lines = doc.splitTextToSize(projectText, 170);

            if (y + (lines.length * 6) > 275) {
                doc.addPage();
                y = 20;
            }

            doc.text(lines, 20, y);
            y += lines.length * 6 + 5;

        });

        // Download PDF
        doc.save("WorkSphere-Reports.pdf");

        Swal.fire({
            icon: "success",
            title: "PDF Exported!",
            text: "Your PDF report has been downloaded.",
            confirmButtonColor: "#F08AA6"
        });

    });

}
