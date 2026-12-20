// My Money Tracker - JavaScript functionality
document.addEventListener("DOMContentLoaded", () => {
  const moneyForm = document.getElementById("moneyForm");
  const descriptionInput = document.getElementById("description");
  const amountInput = document.getElementById("amount");
  const typeInput = document.getElementById("type");
  const categoryInput = document.getElementById("category");
  const dateInput = document.getElementById("date");
  const errorMessage = document.getElementById("errorMessage");
  const transactionList = document.getElementById("transactionList");
  const emptyMessage = document.getElementById("emptyMessage");
  const filterInput = document.getElementById("filter");
  const themeButton = document.getElementById("themeButton");
  const csvButton = document.getElementById("csvButton");

  let transactions = [];
  try {
    transactions = JSON.parse(localStorage.getItem("moneyTransactions")) || [];
  } catch {
    transactions = [];
  }

  const today = () => {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  };
  dateInput.value = today();

  const formatAmount = (amount) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR"
  }).format(amount);

  const saveTransactions = () => {
    localStorage.setItem("moneyTransactions", JSON.stringify(transactions));
  };

  const updateSummary = () => {
    const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
    document.getElementById("incomeTotal").textContent = formatAmount(income);
    document.getElementById("expenseTotal").textContent = formatAmount(expenses);
    document.getElementById("availableBalance").textContent = formatAmount(income - expenses);
  };

  const displayTransactions = () => {
    const selectedType = filterInput.value;
    const visibleItems = transactions.filter(t => selectedType === "all" || t.type === selectedType);
    transactionList.innerHTML = "";
    emptyMessage.hidden = visibleItems.length !== 0;

    visibleItems.forEach(item => {
      const li = document.createElement("li");
      li.className = "transaction-item";

      const details = document.createElement("div");
      const name = document.createElement("span");
      name.className = "transaction-name";
      name.textContent = item.description;
      const meta = document.createElement("span");
      meta.className = "transaction-details";
      meta.textContent = `${item.category} · ${item.date}`;
      details.append(name, meta);

      const actions = document.createElement("div");
      actions.className = "transaction-actions";
      const amount = document.createElement("strong");
      amount.className = item.type === "income" ? "income-amount" : "expense-amount";
      amount.textContent = `${item.type === "income" ? "+" : "-"}${formatAmount(item.amount)}`;
      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.dataset.id = item.id;
      deleteButton.textContent = "Delete";
      actions.append(amount, deleteButton);
      li.append(details, actions);
      transactionList.appendChild(li);
    });
    updateSummary();
  };

  moneyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !amountInput.value || !category || !date) {
      errorMessage.textContent = "Please fill in all the fields.";
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      errorMessage.textContent = "Please enter an amount greater than zero.";
      amountInput.focus();
      return;
    }

    transactions.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      description, amount, type: typeInput.value, category, date
    });
    saveTransactions();
    displayTransactions();
    moneyForm.reset();
    dateInput.value = today();
    errorMessage.textContent = "";
    descriptionInput.focus();
  });

  transactionList.addEventListener("click", (event) => {
    const button = event.target.closest(".delete-button");
    if (!button) return;
    transactions = transactions.filter(t => t.id !== button.dataset.id);
    saveTransactions();
    displayTransactions();
  });

  filterInput.addEventListener("change", displayTransactions);

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeButton.textContent = document.body.classList.contains("dark") ? "Light mode" : "Dark mode";
  });

  csvButton.addEventListener("click", () => {
    if (transactions.length === 0) {
      alert("There are no transactions to download.");
      return;
    }
    const headings = ["Description", "Amount", "Type", "Category", "Date"];
    const rows = transactions.map(t => [t.description, t.amount, t.type, t.category, t.date]);
    const csv = [headings, ...rows].map(row =>
      row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-transactions.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  displayTransactions();
});
