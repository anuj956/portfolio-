// 1. THEME SWITCHER
function setTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    showToast(`Theme changed to ${themeName.toUpperCase()}`);
}

// 2. PARTICLE BACKGROUND CANVAS
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 2 + 0.5;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.fill();
    }
}

for (let i = 0; i < 60; i++) particles.push(new Particle());

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}
animateParticles();

// 3. CHARTS SETUP
let chartSales = null;
let chartEV = null;
let chartRadar = null;

function initCharts() {
    // Sales Simulator Chart
    const ctxS = document.getElementById('chartSalesSim').getContext('2d');
    chartSales = new Chart(ctxS, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Projected Revenue ($)',
                data: [150000, 180000, 220000, 270000, 310000, 342500],
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.15)',
                fill: true,
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
            }
        }
    });

    // EV Predictor Chart
    const ctxE = document.getElementById('chartEVSim').getContext('2d');
    chartEV = new Chart(ctxE, {
        type: 'line',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${i}:00`),
            datasets: [{
                label: 'Load (kW)',
                data: Array.from({length: 24}, (_, i) => Math.sin((i-6)/3.5)*40 + 110),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                fill: true,
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 9 } } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
            }
        }
    });

    // Skills Radar Chart
    const ctxR = document.getElementById('skillsRadarChart').getContext('2d');
    chartRadar = new Chart(ctxR, {
        type: 'radar',
        data: {
            labels: ['Python ETL', 'SQL Queries', 'Power BI / DAX', 'ML Regression', 'Streamlit', 'Data Cleaning'],
            datasets: [{
                label: 'Mastery Level (%)',
                data: [92, 90, 94, 86, 88, 95],
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.25)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                r: {
                    angleLines: { color: 'rgba(255,255,255,0.1)' },
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    pointLabels: { color: '#f8fafc', font: { size: 10 } },
                    ticks: { display: false }
                }
            }
        }
    });
}

// SIMULATOR CALCULATIONS
function updateSalesSim() {
    const discount = parseInt(document.getElementById('sales-input-discount').value);
    const mkt = parseInt(document.getElementById('sales-input-mkt').value);
    const season = parseFloat(document.getElementById('sales-input-season').value);

    document.getElementById('sales-val-discount').innerText = `${discount}%`;
    document.getElementById('sales-val-mkt').innerText = `$${mkt.toLocaleString()}`;
    document.getElementById('sales-val-season').innerText = `${season}x`;

    const baseRev = 200000;
    const rev = Math.round((baseRev + (mkt * 3) - (discount * 1500)) * season);
    const roi = Math.round(((rev - mkt) / mkt) * 100);

    document.getElementById('sales-kpi-rev').innerText = `$${rev.toLocaleString()}`;
    document.getElementById('sales-kpi-roi').innerText = `${roi}%`;

    if (chartSales) {
        const newData = [0.4, 0.55, 0.7, 0.82, 0.92, 1.0].map(factor => Math.round(rev * factor));
        chartSales.data.datasets[0].data = newData;
        chartSales.update();
    }
}

function updateEVSim() {
    const hour = parseInt(document.getElementById('ev-input-hour').value);
    const stations = parseInt(document.getElementById('ev-input-stations').value);

    document.getElementById('ev-val-hour').innerText = `${hour}:00`;
    document.getElementById('ev-val-stations').innerText = `${stations} Stations`;

    const loadKW = Math.round((Math.sin((hour-6)/3.5) + 1.5) * (stations * 2.8));
    const status = loadKW > 220 ? 'HIGH LOAD' : 'OPTIMAL';

    document.getElementById('ev-kpi-load').innerText = `${loadKW} kW`;
    document.getElementById('ev-kpi-status').innerText = status;
    document.getElementById('ev-kpi-status').className = `text-sm font-extrabold mt-1.5 ${loadKW > 220 ? 'text-amber-400' : 'text-cyan-400'}`;

    if (chartEV) {
        const newCurve = Array.from({length: 24}, (_, i) => {
            return Math.round((Math.sin((i-6)/3.5) + 1.5) * (stations * 2.8));
        });
        chartEV.data.datasets[0].data = newCurve;
        chartEV.update();
    }
}

function switchLabTab(tab) {
    const btnSales = document.getElementById('tab-btn-sales');
    const btnEV = document.getElementById('tab-btn-ev');
    const paneSales = document.getElementById('lab-tab-sales');
    const paneEV = document.getElementById('lab-tab-ev');

    if (tab === 'sales') {
        btnSales.className = "px-5 py-2.5 rounded-xl font-bold bg-white text-slate-950 shadow-md transition";
        btnEV.className = "px-5 py-2.5 rounded-xl font-bold text-gray-400 hover:text-white transition";
        paneSales.classList.remove('hidden');
        paneEV.classList.add('hidden');
    } else {
        btnEV.className = "px-5 py-2.5 rounded-xl font-bold bg-white text-slate-950 shadow-md transition";
        btnSales.className = "px-5 py-2.5 rounded-xl font-bold text-gray-400 hover:text-white transition";
        paneEV.classList.remove('hidden');
        paneSales.classList.add('hidden');
    }
}

// 4. PROJECT FILTERS & MODALS
function filterProjects(cat) {
    const btns = document.querySelectorAll('.proj-filter-btn');
    btns.forEach(b => b.className = "proj-filter-btn px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-gray-300 hover:text-white transition");
    event.target.className = "proj-filter-btn active px-3.5 py-1.5 rounded-xl bg-white text-slate-950 font-bold transition";

    const cards = document.querySelectorAll('.proj-card');
    cards.forEach(c => {
        if (cat === 'all' || c.getAttribute('data-category').includes(cat)) {
            c.classList.remove('hidden');
        } else {
            c.classList.add('hidden');
        }
    });
}

const projectDetails = {
    'proj1': {
        tag: 'POWER BI & SQL REPORT',
        content: `<h3 class="text-base font-bold text-white mb-2">Retail Sales & Revenue Dashboard Architecture</h3>
        <p class="text-gray-300 leading-relaxed">Processed 100,000+ sales transactions. Created a relational Star-Schema model connecting Fact_Sales with Dimension tables.</p>
        <ul class="list-disc pl-4 space-y-1 text-gray-300">
            <li>Dynamic DAX metric evaluation for rolling revenue averages.</li>
            <li>Power Query M scripting for multi-source data ingestion.</li>
            <li>Slicers by Region, Product Category, and Fiscal Quarter.</li>
        </ul>`
    },
    'proj2': {
        tag: 'MACHINE LEARNING PIPELINE',
        content: `<h3 class="text-base font-bold text-white mb-2">EV Demand Prediction Engineering</h3>
        <p class="text-gray-300 leading-relaxed">Constructed a predictive ML pipeline estimating EV charging station load spikes.</p>
        <ul class="list-disc pl-4 space-y-1 text-gray-300">
            <li>Achieved 94% R² evaluation score using Random Forest Regressor.</li>
            <li>Feature scaling & temporal feature extraction.</li>
            <li>Streamlit UI deployment with Plotly load curves.</li>
        </ul>`
    },
    'proj3': {
        tag: 'RFM SEGMENTATION MODEL',
        content: `<h3 class="text-base font-bold text-white mb-2">Customer Behavior Cohort Analysis</h3>
        <p class="text-gray-300 leading-relaxed">Grouped customers by Recency, Frequency, and Monetary scores using K-Means clustering.</p>
        <ul class="list-disc pl-4 space-y-1 text-gray-300">
            <li>Elbow method optimization to select k=4 clusters.</li>
            <li>Identified Loyal, At-Risk, and High-Spender user segments.</li>
        </ul>`
    },
    'proj4': {
        tag: 'WEB ENTERPRISE APP',
        content: `<h3 class="text-base font-bold text-white mb-2">Shreeram Krupa Portal</h3>
        <p class="text-gray-300 leading-relaxed">Responsive enterprise portal developed for service tracking and analytics reporting.</p>`
    }
};

function openProjectModal(id) {
    const data = projectDetails[id];
    if (!data) return;
    document.getElementById('modal-tag').innerText = data.tag;
    document.getElementById('modal-body').innerHTML = data.content;
    document.getElementById('proj-modal').classList.remove('hidden');
}

function closeProjectModal() {
    document.getElementById('proj-modal').classList.add('hidden');
}

// 5. HELPER FUNCTIONS
function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'glass-card px-4 py-3 rounded-xl border border-emerald-400 text-xs font-mono text-white flex items-center gap-2 shadow-2xl';
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-emerald-400"></i> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function copyToClipboard(text, label) {
    const temp = document.createElement('textarea');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast(`${label} copied to clipboard!`);
}

function copyAllBullets() {
    const text = `• Data Pipeline Engineering: Processed, cleaned, and aggregated over 100,000+ transactional records using Python and SQL.\n• Business Intelligence: Built executive dashboards in Power BI and Streamlit with dynamic DAX metrics.\n• Predictive Analytics: Trained Scikit-Learn regression models (Random Forest) achieving 94% R² accuracy.`;
    copyToClipboard(text, "All Resume Bullets");
}

function handleContactSubmit(e) {
    e.preventDefault();
    showToast("Message sent successfully! Anuj will reply shortly.");
    e.target.reset();
}

// Window load
window.onload = function() {
    initCharts();
    updateSalesSim();
    updateEVSim();
};