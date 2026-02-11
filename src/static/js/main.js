
document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const clearBtn = document.getElementById('clearBtn');
    const newsText = document.getElementById('newsText');
    const trainBtn = document.getElementById('trainBtn');
    
    // UI Elements
    const resultPlaceholder = document.getElementById('resultPlaceholder');
    const resultContent = document.getElementById('resultContent');
    const loadingSpinner = document.getElementById('loadingSpinner');
    
    const verdictBadge = document.getElementById('verdictBadge');
    const confidenceValue = document.getElementById('confidenceValue');
    const meterFill = document.getElementById('meterFill');
    const probReal = document.getElementById('probReal');
    const probFake = document.getElementById('probFake');

    // Analyze Action
    analyzeBtn.addEventListener('click', async () => {
        const text = newsText.value.trim();
        if (!text) {
            alert('Please enter some text to analyze.');
            return;
        }

        // Show loading
        resultPlaceholder.style.display = 'none';
        resultContent.style.display = 'none';
        loadingSpinner.style.display = 'flex';
        analyzeBtn.disabled = true;

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });

            const data = await response.json();

            if (data.error) {
                alert('Error: ' + data.error);
                resultPlaceholder.style.display = 'flex';
            } else {
                updateUI(data);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while analyzing.');
            resultPlaceholder.style.display = 'flex';
        } finally {
            loadingSpinner.style.display = 'none';
            analyzeBtn.disabled = false;
        }
    });

    // Clear Action
    clearBtn.addEventListener('click', () => {
        newsText.value = '';
        resultContent.style.display = 'none';
        resultPlaceholder.style.display = 'flex';
    });

    // Train Action
    trainBtn.addEventListener('click', async () => {
        if (!confirm('This will start model training in the background. It may take a while. Continue?')) {
            return;
        }
        
        trainBtn.disabled = true;
        trainBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Training...';

        try {
            const response = await fetch('/train', { method: 'POST' });
            const data = await response.json();
            alert(data.message);
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to start training.');
        } finally {
            setTimeout(() => {
                trainBtn.disabled = false;
                trainBtn.innerHTML = '<i class="fa-solid fa-dumbbell"></i> Retrain Model';
            }, 2000);
        }
    });

    function updateUI(data) {
        resultPlaceholder.style.display = 'none';
        resultContent.style.display = 'block';

        // Verdict
        verdictBadge.textContent = data.label;
        verdictBadge.className = 'verdict-badge';
        if (data.label === 'Real') {
            verdictBadge.classList.add('verdict-real');
            meterFill.style.backgroundColor = '#10b981';
        } else {
            verdictBadge.classList.add('verdict-fake');
            meterFill.style.backgroundColor = '#ef4444';
        }

        // Confidence
        confidenceValue.textContent = data.confidence + '%';
        meterFill.style.width = data.confidence + '%';

        // Probabilities
        probReal.textContent = data.probabilities.Real + '%';
        probFake.textContent = data.probabilities.Fake + '%';
    }
});
