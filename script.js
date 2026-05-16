const plannerContainer =
document.getElementById("plannerContainer");

let openedExpenseBox = null;

// 🔥 GLOBAL STORAGE
let dayBalanceMap = {};

// =========================
// LEAP YEAR
// =========================
function isLeapYear(year) {
  return (
    (year % 4 === 0 && year % 100 !== 0) ||
    year % 400 === 0
  );
}

// =========================
// GENERATE PLANNER
// =========================
function generatePlanner() {

  plannerContainer.innerHTML = "";
  dayBalanceMap = {};

  let year =
    document.getElementById("yearInput").value;

  if (year === "") {
    alert("Enter a year");
    return;
  }

  year = Number(year);

  const months = [
    { name: "January", days: 31 },
    { name: "February", days: isLeapYear(year) ? 29 : 28 },
    { name: "March", days: 31 },
    { name: "April", days: 30 },
    { name: "May", days: 31 },
    { name: "June", days: 30 },
    { name: "July", days: 31 },
    { name: "August", days: 31 },
    { name: "September", days: 30 },
    { name: "October", days: 31 },
    { name: "November", days: 30 },
    { name: "December", days: 31 }
  ];

  months.forEach((month) => {

    const details = document.createElement("details");
    details.classList.add("month-box");

    const summary = document.createElement("summary");
    summary.innerText = `📅 ${month.name}`;
    details.appendChild(summary);

    const salaryBox = document.createElement("div");
    salaryBox.classList.add("salary-box");

    salaryBox.innerHTML = `
      <p>
        💰 Monthly Salary:
        <input type="number" class="salary-input" placeholder="Enter Salary">
      </p>
    `;

    details.appendChild(salaryBox);

    const salaryInput =
      salaryBox.querySelector(".salary-input");

    for (let i = 1; i <= month.days; i++) {

      const dayDiv = document.createElement("details");
      dayDiv.classList.add("day");

      dayDiv.dataset.key = `${month.name}-${i}`;
      dayDiv.dataset.month = month.name;

      dayDiv.innerHTML = `
        <summary>
          <div class="day-header">
            <span>📆 ${i} ${month.name}</span>
            <span class="expense-total">Expense: ₹0</span>
            <span class="remaining-money">Remaining: ₹0</span>
          </div>
        </summary>
      `;

      dayDiv.addEventListener("toggle", () => {

        if (
          dayDiv.open &&
          openedExpenseBox &&
          openedExpenseBox !== dayDiv
        ) {
          openedExpenseBox.open = false;
        }

        openedExpenseBox = dayDiv;

        if (dayDiv.open && !dayDiv.querySelector(".expense-box")) {
          showExpenses(dayDiv, salaryInput);
        }

        // 🔥 FIX: always recalc when opening a day
        let key = dayDiv.dataset.key;
        if (dayBalanceMap[key] !== undefined) {
          recomputeFromKey(key);
        }

      });

      details.appendChild(dayDiv);
    }

    plannerContainer.appendChild(details);

  });

}

// =========================
// EXPENSE BOX
// =========================
function showExpenses(dayDiv, salaryInput) {

  const expenseBox = document.createElement("div");
  expenseBox.classList.add("expense-box");

  expenseBox.innerHTML = `<table border="1" style="width:100%; margin-top:10px; border-collapse:collapse; text-align:center;">

    <tr>
      <th>Expense Type</th>
      <th>Amount</th>
      <th>Investment</th>
      <th>Investment Amount</th>
      <th>Remaining</th>
    </tr>

    <tr>
      <td>Food</td>
      <td><input type="number" value="0" class="expense-input"></td>
      <td>Gold</td>
      <td><input type="number" value="0" class="investment-input"></td>
      <td class="remaining-cell">₹0</td>
    </tr>

    <tr>
      <td>Travel</td>
      <td><input type="number" value="0" class="expense-input"></td>
      <td>SIP</td>
      <td><input type="number" value="0" class="investment-input"></td>
      <td class="remaining-cell">₹0</td>
    </tr>

    <tr>
      <td>Rent</td>
      <td><input type="number" value="0" class="expense-input"></td>
      <td>Stocks</td>
      <td><input type="number" value="0" class="investment-input"></td>
      <td class="remaining-cell">₹0</td>
    </tr>

    <tr>
      <td>Shopping</td>
      <td><input type="number" value="0" class="expense-input"></td>
      <td>Crypto</td>
      <td><input type="number" value="0" class="investment-input"></td>
      <td class="remaining-cell">₹0</td>
    </tr>

  </table>

  <br>

  <button class="custom-btn">+ Add Custom</button>

  <div class="custom-form" style="display:none; margin-top:15px;">
    <input type="text" class="custom-name" placeholder="Name">
    <input type="number" class="custom-money" placeholder="Money">

    <select class="custom-type">
      <option value="Investment">Investment</option>
      <option value="Expenditure">Expenditure</option>
    </select>

    <button class="add-custom-row">OK</button>
  </div>`

  dayDiv.appendChild(expenseBox);

  // =========================
  // BALANCE LOGIC
  // =========================
  function updateBalance() {

    const rows = expenseBox.querySelectorAll("table tr");

    let key = dayDiv.dataset.key;
    let salary;

    let prevKey = getPrevKey(key);

    if (prevKey && dayBalanceMap[prevKey] !== undefined) {
      salary = dayBalanceMap[prevKey];
    }

    if (salary === undefined || isNaN(salary)) {
      salary = Number(salaryInput.value || 0);
    }

    let running = salary;
    let totalE = 0;
    let totalI = 0;

    rows.forEach((row, index) => {
      if (index === 0) return;

      let e = Number(row.querySelector(".expense-input")?.value || 0);
      let i = Number(row.querySelector(".investment-input")?.value || 0);

      totalE += e;
      totalI += i;

      running -= (e + i);

      const cell = row.querySelector(".remaining-cell");
      if (cell) cell.innerText = `₹${running}`;
    });

    dayDiv.querySelector(".expense-total").innerText =
      `Expense: ₹${totalE + totalI}`;

    dayDiv.querySelector(".remaining-money").innerText =
      `Remaining: ₹${salary - (totalE + totalI)}`;

    dayBalanceMap[key] = running;

    // 🔥 FIXED
    recomputeFromKey(key);
  }

  expenseBox.addEventListener("input", updateBalance);

  // =========================
  // YOUR CUSTOM CODE (UNCHANGED)
  // =========================
const customBtn = expenseBox.querySelector(".custom-btn");
const customForm = expenseBox.querySelector(".custom-form");
const addBtn = expenseBox.querySelector(".add-custom-row");

customBtn.addEventListener("click", () => {
  customForm.style.display =
    customForm.style.display === "block" ? "none" : "block";
});

addBtn.addEventListener("click", () => {

  const name =
    expenseBox.querySelector(".custom-name").value.trim();

  const money =
    Number(expenseBox.querySelector(".custom-money").value);

  const type =
    expenseBox.querySelector(".custom-type").value;

  if (!name || money <= 0) {
    alert("Fill all fields");
    return;
  }

  const table = expenseBox.querySelector("table");
  const rows = table.querySelectorAll("tr");

  let added = false;

  rows.forEach((r, index) => {

    if (index === 0 || added) return;

    const expenseCell = r.children[0];
    const expenseAmountCell = r.children[1];
    const investmentCell = r.children[2];
    const investmentAmountCell = r.children[3];

    if (
      type === "Expenditure" &&
      (expenseCell.innerText === "-" || expenseCell.innerText.trim() === "")
    ) {
      expenseCell.innerText = name;
      expenseAmountCell.innerHTML =
        `<input type="number" value="${money}" class="expense-input">`;
      added = true;
    }

    else if (
      type === "Investment" &&
      (investmentCell.innerText === "-" || investmentCell.innerText.trim() === "")
    ) {
      investmentCell.innerText = name;
      investmentAmountCell.innerHTML =
        `<input type="number" value="${money}" class="investment-input">`;
      added = true;
    }

  });

  if (!added) {

    const row = document.createElement("tr");

    if (type === "Expenditure") {
      row.innerHTML = `
        <td>${name}</td>
        <td><input type="number" value="${money}" class="expense-input"></td>
        <td>-</td>
        <td>-</td>
        <td class="remaining-cell">₹0</td>
      `;
    } else {
      row.innerHTML = `
        <td>-</td>
        <td>-</td>
        <td>${name}</td>
        <td><input type="number" value="${money}" class="investment-input"></td>
        <td class="remaining-cell">₹0</td>
      `;
    }

    table.appendChild(row);
  }

  expenseBox.querySelector(".custom-name").value = "";
  expenseBox.querySelector(".custom-money").value = "";
  customForm.style.display = "none";

  expenseBox.dispatchEvent(new Event("input"));
});

  updateBalance();
}

// =========================
// PREVIOUS KEY
// =========================
function getPrevKey(key) {
  let [m, d] = key.split("-");
  d = Number(d);
  if (d <= 1) return null;
  return `${m}-${d - 1}`;
}

// =========================
// 🔥 FIXED RECOMPUTE ENGINE
// =========================
function recomputeFromKey(startKey) {

  let all = document.querySelectorAll(".day");
  let start = false;
  let last = dayBalanceMap[startKey];
  let [currentMonth] = startKey.split("-");

  all.forEach(day => {

    let key = day.dataset.key;

    if (key === startKey) {
      start = true;
      return;
    }

    if (!start) return;

    let [monthName] = key.split("-");
    let running = last;

    if (monthName !== currentMonth) {
      const monthBox = day.closest(".month-box");
      const salaryInput = monthBox?.querySelector(".salary-input");
      running = Number(salaryInput?.value || 0);
      currentMonth = monthName;
    }

    const box = day.querySelector(".expense-box");
    if (!box) {
      last = running;
      return;
    }

    const rows = box.querySelectorAll("table tr");

    

    rows.forEach((row, i) => {
      if (i === 0) return;

      let e = Number(row.querySelector(".expense-input")?.value || 0);
      let iVal = Number(row.querySelector(".investment-input")?.value || 0);

      running -= (e + iVal);

      const cell = row.querySelector(".remaining-cell");
      if (cell) cell.innerText = `₹${running}`;
    });

    day.querySelector(".remaining-money").innerText =
      `Remaining: ₹${running}`;

    dayBalanceMap[key] = running;
    last = running;
  });
}