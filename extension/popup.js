document.addEventListener('DOMContentLoaded', () => {
    const priceInput = document.getElementById('price');
    const downPctInput = document.getElementById('downPct');
    const rateInput = document.getElementById('rate');
    const taxAnnualInput = document.getElementById('taxAnnual');
    const hoaInput = document.getElementById('hoa');

    const calcBtn = document.getElementById('calcBtn');
    const saveBtn = document.getElementById('saveBtn');
    const resultDiv = document.getElementById('result');
    const resultTotal = document.getElementById('result-total');
    const statusDiv = document.getElementById('status');

    let currentResult = null;
    let currentUrl = '';
    let currentImage = null;

    // Attempt to scrape data from current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            currentUrl = tabs[0].url;

            // Capture the visible tab for a thumbnail
            chrome.tabs.captureVisibleTab(tabs[0].windowId, { format: 'jpeg', quality: 20 }, (dataUrl) => {
                if (!chrome.runtime.lastError) {
                    currentImage = dataUrl;
                }
            });

            chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                func: () => ({
                    price: document.querySelector('[data-testid="price"] span')?.innerText,
                    // other scraping logic can go here
                })
            }, (results) => {
                if (chrome.runtime.lastError) {
                    console.log("Not a scraping supported page or permission denied.");
                    return;
                }
                if (results && results[0] && results[0].result) {
                    const res = results[0].result;
                    if (res.price) {
                        const numLine = Number(res.price.replace(/[^0-9]/g, ''));
                        if (numLine) priceInput.value = numLine;
                    }
                }
            });
        }
    });

    calcBtn.addEventListener('click', async () => {
        statusDiv.innerText = "Calculating...";
        const reqBody = {
            price: Number(priceInput.value),
            downPct: Number(downPctInput.value),
            rate: Number(rateInput.value),
            taxAnnual: Number(taxAnnualInput.value),
            hoa: Number(hoaInput.value),
            insurance: 100, // default
            loanTermYears: 30
        };

        try {
            const resp = await fetch('http://localhost:3001/api/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reqBody)
            });
            if (!resp.ok) throw new Error("API Error");

            const data = await resp.json();
            currentResult = data;

            resultTotal.innerText = `$${data.monthlyBreakdown.total.toLocaleString()}`;
            resultDiv.style.display = 'block';
            saveBtn.style.display = 'block';
            statusDiv.innerText = "";
        } catch (err) {
            statusDiv.innerText = "Error: Cannot reach backend. Is it running?";
            console.error(err);
        }
    });

    saveBtn.addEventListener('click', async () => {
        if (!currentResult) return;
        statusDiv.innerText = "Saving to Dashboard...";

        // Save scenario to backend
        const payload = {
            price: Number(priceInput.value),
            downPct: Number(downPctInput.value),
            rate: Number(rateInput.value),
            taxAnnual: Number(taxAnnualInput.value),
            hoa: Number(hoaInput.value),
            label: `Ext Scan ($${priceInput.value})`,
            insurance: 100,
            loanTermYears: 30,
            url: currentUrl,
            image: currentImage
        };

        try {
            const resp = await fetch('http://localhost:3001/api/properties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!resp.ok) throw new Error("API Error");
            statusDiv.innerText = "Saved successfully!";
            statusDiv.style.color = "#10b981"; // success green
        } catch (err) {
            statusDiv.innerText = "Failed to save. Is backend running?";
            statusDiv.style.color = "#ef4444"; // danger red
        }
    });
});
