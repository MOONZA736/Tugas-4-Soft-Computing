let isTugas2SourceLoaded = false;
let isTugas3SourceLoaded = false;
let isTugas4SourceLoaded = false;

function loadMateri(algoritma, clickedButton = null) {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = '<h2>Memuat...</h2>'; 

    fetch(`/api/materi/${algoritma}`)
        .then(response => {
            if (!response.ok) { 
                return response.json().then(err => { throw new Error(err.error || 'Gagal memuat data dari backend.'); });
            }
            return response.json();
        })
        .then(data => {
            let htmlContent = '<h3><span style="color: #007BFF;">♦</span> ' + data.judul + '</h3>'; 
            htmlContent += '<h4>Pengertian:</h4>';
            htmlContent += `<p>${data.pengertian}</p>`;
            htmlContent += '<h4>Kelebihan:</h4><ul>';
            data.kelebihan.forEach(item => { htmlContent += `<li>${item}</li>`; });
            htmlContent += '</ul>';
            htmlContent += '<h4>Kekurangan:</h4><ul>';
            data.kekurangan.forEach(item => { htmlContent += `<li>${item}</li>`; });
            htmlContent += '</ul>';
            contentArea.innerHTML = htmlContent;
            
            if (clickedButton) {
                const buttons = document.querySelectorAll('.alg-button');
                buttons.forEach(button => button.classList.remove('active-alg'));
                clickedButton.classList.add('active-alg');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            contentArea.innerHTML = `<h4 class="error-title">❌ Error Memuat Materi</h4><p class="error-message">Gagal memuat data algoritma: ${error.message}</p>`;
        });
}

function loadGaSourceCode() {
    if (isTugas2SourceLoaded) return; 
    const codeBlock = document.querySelector('#source-code-area .code-block');
    codeBlock.textContent = 'Memuat kode sumber...';
    
    fetch('/api/get_ga_source')
        .then(response => response.json())
        .then(data => {
            document.getElementById('source-code-area').innerHTML = `<pre class="code-block">${data.source_code}</pre>`;
            isTugas2SourceLoaded = true;
        })
        .catch(error => {
            document.getElementById('source-code-area').innerHTML = `<p class="error">Gagal memuat kode sumber: ${error.message}</p>`;
        });
}

function runGeneticAlgorithm(params) {
    const outputArea = document.getElementById('output-area');
    const initialMessage = document.getElementById('initial-message');
    const runButton = document.getElementById('run-ga-button');

    initialMessage.style.display = 'none';
    outputArea.innerHTML = `<p class="loading-message">🚀 Algoritma berjalan...</p>`;
    runButton.disabled = true; runButton.textContent = '⏳ Menjalankan...';

    fetch('/api/run_ga', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params) })
    .then(response => {
        if (!response.ok) { return response.json().then(err => { throw new Error(err.error || 'Terjadi kesalahan pada server.'); }); }
        return response.json();
    })
    .then(data => {
        outputArea.innerHTML = `
            <h4>Parameter yang Digunakan:</h4>
            <ul class="params-list">
                <li>Populasi: <strong>${data.parameters.pop_size}</strong></li>
                <li>Generasi: <strong>${data.parameters.generations}</strong></li>
                <li>Crossover Rate: <strong>${data.parameters.crossover_rate}</strong></li>
                <li>Mutasi Rate: <strong>${data.parameters.mutation_rate}</strong></li>
                <li>Seed: <strong>${data.parameters.random_seed}</strong></li>
            </ul>
            <h4 class="mt-4">Log Output Proses Evolusi Knapsack</h4>
            <pre class="output-block">${data.output}</pre>
        `;
    })
    .catch(error => {
        outputArea.innerHTML = `<h4 class="error-title">❌ Error</h4><p class="error-message">${error.message}</p>`;
    })
    .finally(() => {
        runButton.disabled = false; runButton.textContent = '🔥 Jalankan Algoritma Genetika';
    });
}

function loadTspSourceCode() {
    if (isTugas3SourceLoaded) return; 
    const codeBlock = document.querySelector('#tsp-source-code-area .code-block');
    codeBlock.textContent = 'Memuat kode sumber TSP...';

    fetch('/api/get_tsp_source')
        .then(response => response.json())
        .then(data => {
            document.getElementById('tsp-source-code-area').innerHTML = `<pre class="code-block">${data.source_code}</pre>`;
            isTugas3SourceLoaded = true;
        })
        .catch(error => {
            document.getElementById('tsp-source-code-area').innerHTML = `<p class="error">Gagal memuat kode sumber TSP: ${error.message}</p>`;
        });
}

function runTspGeneticAlgorithm(params) {
    const outputArea = document.getElementById('tsp-output-area');
    const initialMessage = document.getElementById('tsp-initial-message');
    const runButton = document.getElementById('run-tsp-button');

    initialMessage.style.display = 'none';
    outputArea.innerHTML = `<p class="loading-message">🚀 Algoritma TSP berjalan, ini mungkin memakan waktu beberapa detik...</p>`;
    runButton.disabled = true; runButton.textContent = '⏳ Menjalankan...';

    fetch('/api/run_tsp_ga', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params) })
    .then(response => {
        if (!response.ok) { return response.json().then(err => { throw new Error(err.error || 'Terjadi kesalahan pada server.'); }); }
        return response.json();
    })
    .then(data => {
        outputArea.innerHTML = `
            <h4>Parameter yang Digunakan:</h4>
            <ul class="params-list">
                <li>Populasi: <strong>${data.parameters.pop_size}</strong></li>
                <li>Generasi: <strong>${data.parameters.generations}</strong></li>
                <li>Turnamen K: <strong>${data.parameters.tournament_k}</strong></li>
                <li>Prob. Crossover (PC): <strong>${data.parameters.pc}</strong></li>
                <li>Prob. Mutasi (PM): <strong>${data.parameters.pm}</strong></li>
                <li>Elite Size: <strong>${data.parameters.elite_size}</strong></li>
                <li>Seed: <strong>${data.parameters.random_seed}</strong></li>
            </ul>
            <h4 class="mt-4">Log Output Proses Evolusi TSP</h4>
            <pre class="output-block">${data.output}</pre>
        `;
    })
    .catch(error => {
        outputArea.innerHTML = `<h4 class="error-title">❌ Error</h4><p class="error-message">${error.message}</p>`;
    })
    .finally(() => {
        runButton.disabled = false; runButton.textContent = '🔥 Jalankan TSP-GA';
    });
}

function loadAnfisSourceCode() {
    if (isTugas4SourceLoaded) return;
    const codeBlock = document.querySelector('#anfis-source-code-area .code-block');
    codeBlock.textContent = 'Memuat kode sumber ANFIS...';

    fetch('/api/get_anfis_source')
        .then(response => response.json())
        .then(data => {
            document.getElementById('anfis-source-code-area').innerHTML = `<pre class="code-block">${data.source_code}</pre>`;
            isTugas4SourceLoaded = true;
        })
        .catch(error => {
            document.getElementById('anfis-source-code-area').innerHTML = `<p class="error">Gagal memuat kode sumber ANFIS: ${error.message}</p>`;
        });
}

function runAnfis(params) {
    const outputArea = document.getElementById('anfis-output'); 
    const runButton = document.getElementById('run-anfis-button');
    const initialMessage = document.getElementById('anfis-initial-message');
    const resultsArea = document.getElementById('anfis-results-area'); 
    
    if (initialMessage) {
        initialMessage.style.display = 'none';
    }
    
    if (resultsArea) {
        resultsArea.style.display = 'block'; 
    }

    outputArea.textContent = '🚀 Menjalankan ANFIS...';
    runButton.disabled = true; runButton.textContent = '⏳ Menjalankan...';

    document.getElementById('param-anfis-epochs').innerHTML = `Epochs (Pelatihan): <strong>${params.epochs}</strong>`;
    document.getElementById('param-anfis-tolerance').innerHTML = `Toleransi Error (Epsilon): <strong>${params.tolerance}</strong>`;
    document.getElementById('param-anfis-a').innerHTML = `MF Parameter A (Lebar): <strong>${params.a}</strong>`;
    document.getElementById('param-anfis-b').innerHTML = `MF Parameter B (Kemiringan): <strong>${params.b}</strong>`;
    document.getElementById('param-anfis-c').innerHTML = `MF Parameter C (Pusat): <strong>${params.c}</strong>`;
    document.getElementById('param-anfis-x').innerHTML = `Input X (Prediksi): <strong>${params.x}</strong>`;
    document.getElementById('param-anfis-y').innerHTML = `Input Y (Prediksi): <strong>${params.y}</strong>`;

    fetch('/api/run_anfis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Terjadi kesalahan server.'); });
        return response.json();
    })
    .then(data => {
        outputArea.textContent = data.output;
    })
    .catch(error => {
        outputArea.textContent = `❌ Error: ${error.message}`;
    })
    .finally(() => {
        runButton.disabled = false; runButton.textContent = '🚀 Latih & Prediksi ANFIS';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.tab-button'); 
    const tabPanes = document.querySelectorAll('.tab-pane'); 

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            tabPanes.forEach(pane => pane.classList.remove('active-content'));
            const activePane = document.querySelector(`[data-tab-content="${targetTab}"]`);
            if (activePane) { activePane.classList.add('active-content'); }

            if (targetTab === 'tugas1') { 
                loadMateri('fuzzy', document.querySelector('.alg-button[onclick*="fuzzy"]'));
            }
            else if (targetTab === 'tugas2') { loadGaSourceCode(); } 
            else if (targetTab === 'tugas3') { loadTspSourceCode(); }
            else if (targetTab === 'tugas4') { loadAnfisSourceCode(); }
        });
    });

    const gaForm = document.getElementById('ga-form');
    if (gaForm) {
        gaForm.addEventListener('submit', (event) => {
            event.preventDefault(); 
            const params = {
                pop_size: document.getElementById('pop_size').value, generations: document.getElementById('generations').value,
                crossover_rate: document.getElementById('crossover_rate').value, mutation_rate: document.getElementById('mutation_rate').value,
                random_seed: document.getElementById('random_seed').value
            };
            runGeneticAlgorithm(params);
        });
    }
    
    const tspGaForm = document.getElementById('tsp-ga-form');
    if (tspGaForm) {
        tspGaForm.addEventListener('submit', (event) => {
            event.preventDefault(); 
            const params = {
                pop_size: document.getElementById('tsp_pop_size').value, generations: document.getElementById('tsp_generations').value,
                tournament_k: document.getElementById('tsp_tournament_k').value, pc: document.getElementById('tsp_pc').value,
                pm: document.getElementById('tsp_pm').value, elite_size: document.getElementById('tsp_elite_size').value,
                random_seed: document.getElementById('tsp_random_seed').value
            };
            runTspGeneticAlgorithm(params);
        });
    }

    const anfisForm = document.getElementById('anfis-form');
    if (anfisForm) {
        anfisForm.addEventListener('submit', (event) => {
            event.preventDefault(); 
            const params = {
                epochs: parseInt(document.getElementById('anfis_epochs').value),
                tolerance: parseFloat(document.getElementById('anfis_tolerance').value),
                a: parseFloat(document.getElementById('param_a').value),
                b: parseFloat(document.getElementById('param_b').value),
                c: parseFloat(document.getElementById('param_c').value),
                x: parseFloat(document.getElementById('input_x').value),
                y: parseFloat(document.getElementById('input_y').value)
            };
            runAnfis(params);
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const initialTab = urlParams.get('tab');
    if (initialTab) {
        const targetButton = document.querySelector(`.tab-button[data-tab="${initialTab}"]`);
        if (targetButton) {
            targetButton.click(); 
        }
    } else {
        document.querySelector('.tab-button[data-tab="tugas1"]').click();
    }
});