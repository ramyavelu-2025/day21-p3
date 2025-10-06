  const API_URL = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd";
    const tableBody = document.getElementById("priceTable");
    const errorMsg = document.getElementById("errorMsg");
    const refreshBtn = document.getElementById("refreshBtn");
    const saveBtn = document.getElementById("saveCoins");
    const selectEl = document.getElementById("coinSelect");

    let selectedCoins = JSON.parse(localStorage.getItem("trackedCoins")) || ["bitcoin", "ethereum", "dogecoin"];
    let allCoins = [
      "bitcoin", "ethereum", "dogecoin", "cardano", "solana",
      "litecoin", "ripple", "tron", "polkadot", "avalanche"
    ];
    let loadedCount = 3; // Initial visible coins

    // -------- Fetch Prices with Promise Chain (auto-refresh) --------
    function fetchPricesPromise() {
      fetch(API_URL + "&ids=" + selectedCoins.slice(0, loadedCount).join(","))
        .then(res => {
          if (!res.ok) throw new Error("Network error");
          return res.json();
        })
        .then(data => {
          renderTable(data);
          errorMsg.textContent = "";
        })
        .catch(err => {
          errorMsg.textContent = "Failed to fetch prices: " + err.message;
        });
    }

    // -------- Async/Await Manual Refresh --------
    async function fetchPricesAsync() {
      try {
        const res = await fetch(API_URL + "&ids=" + selectedCoins.slice(0, loadedCount).join(","));
        if (!res.ok) throw new Error("Network error");
        const data = await res.json();
        renderTable(data);
        errorMsg.textContent = "";
      } catch (err) {
        errorMsg.textContent = "Failed to fetch prices: " + err.message;
      }
    }

    // -------- Render Table --------
    function renderTable(data) {
      const rows = data.map(coin => `
        <tr>
          <td><strong>${coin.name}</strong> (${coin.symbol.toUpperCase()})</td>
          <td>$${coin.current_price.toLocaleString()}</td>
          <td class="${coin.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}">
            ${coin.price_change_percentage_24h.toFixed(2)}%
          </td>
          <td>${new Date(coin.last_updated).toLocaleTimeString()}</td>
        </tr>
      `).join("");
      tableBody.innerHTML = rows;
    }

    // -------- Save Selected Coins --------
    saveBtn.addEventListener("click", () => {
      selectedCoins = Array.from(selectEl.selectedOptions).map(opt => opt.value);
      localStorage.setItem("trackedCoins", JSON.stringify(selectedCoins));
      loadedCount = 3; // reset visible coins
      fetchPricesAsync();
    });

    // -------- Manual Refresh --------
    refreshBtn.addEventListener("click", () => {
      fetchPricesAsync();
    });

    // -------- Infinite Scroll --------
    window.addEventListener("scroll", () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 10) {
        if (loadedCount < selectedCoins.length) {
          loadedCount += 2;
          fetchPricesAsync();
        }
      }
    });

    // -------- Auto Refresh Every 30 seconds --------
    setInterval(fetchPricesPromise, 30000);

    // -------- Initialize --------
    function init() {
      // Preselect saved coins
      Array.from(selectEl.options).forEach(opt => {
        if (selectedCoins.includes(opt.value)) opt.selected = true;
      });
      fetchPricesAsync();
    }

    init();