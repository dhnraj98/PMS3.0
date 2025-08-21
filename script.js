document.addEventListener("DOMContentLoaded", () => {
  // --- Fuel Rates ---
  const dieselInput = document.getElementById("diesel");
  const petrolInput = document.getElementById("petrol");
  const updateBtn = document.getElementById("updateBtn");
  const currentRates = document.getElementById("currentRates");
  
  let dieselRate = 0;
  let petrolRate = 0;
  
  // Load saved fuel rates
  const savedRates = JSON.parse(localStorage.getItem("fuelRates"));
  if (savedRates) {
    dieselRate = savedRates.diesel;
    petrolRate = savedRates.petrol;
    dieselInput.value = dieselRate;
    petrolInput.value = petrolRate;
    currentRates.textContent = `Diesel: ₹${dieselRate} | Petrol: ₹${petrolRate}`;
  }
  
  updateBtn.addEventListener("click", () => {
    dieselRate = parseFloat(dieselInput.value) || 0;
    petrolRate = parseFloat(petrolInput.value) || 0;
    
    currentRates.textContent = `Diesel: ₹${dieselRate} | Petrol: ₹${petrolRate}`;
    
    localStorage.setItem("fuelRates", JSON.stringify({
      diesel: dieselRate,
      petrol: petrolRate,
      timestamp: Date.now()
    }));
    
    updateSales();
  });
  
  // --- Machine Manager ---
  const machineType = document.getElementById("machineType");
  const addMachineBtn = document.getElementById("addMachineBtn");
  const calculateBtn = document.getElementById("calculateBtn");
  const machineList = document.getElementById("machineList");
  const salesSummary = document.getElementById("salesSummary");
  const totalSaleDiv = document.getElementById("totalSale");
  
  let petrolCount = 0;
  let dieselCount = 0;
  
  // Load machines from localStorage
  const savedMachines = JSON.parse(localStorage.getItem("machines")) || [];
  savedMachines.forEach(m => addMachineFromStorage(m.name, m.type, m.oldVal, m.newVal));
  
  // Initialize counters based on saved machines
  resetCounters();
  
  addMachineBtn.addEventListener("click", () => {
    const type = machineType.value;
    let name = "";
    
    if (type === "Petrol") {
      petrolCount++;
      name = `Petrol ${String.fromCharCode(64 + petrolCount)}`;
    } else {
      dieselCount++;
      name = `Diesel ${String.fromCharCode(64 + dieselCount)}`;
    }
    
    addMachineFromStorage(name, type, "", ""); // Blank readings
  });
  
  function addMachineFromStorage(name, type, oldVal, newVal) {
    const div = document.createElement("div");
    div.classList.add("machine");
    div.dataset.type = type;
    
    // Name
    const nameEl = document.createElement("span");
    nameEl.textContent = name;
    div.appendChild(nameEl);
    
    // Old Reading
    const oldInput = document.createElement("input");
    oldInput.type = "number";
    oldInput.placeholder = "Old Reading";
    oldInput.value = oldVal || "";
    div.appendChild(oldInput);
    
    // New Reading
    const newInput = document.createElement("input");
    newInput.type = "number";
    newInput.placeholder = "New Reading";
    newInput.value = newVal || "";
    div.appendChild(newInput);
    
    // Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("deleteBtn");
    deleteBtn.addEventListener("click", () => {
      div.remove();
      saveMachines();
      updateSales();
      resetCounters();
      renameMachines();
    });
    div.appendChild(deleteBtn);
    
    // Save on input change
    oldInput.addEventListener("input", saveMachines);
    newInput.addEventListener("input", saveMachines);
    
    machineList.appendChild(div);
    saveMachines();
  }
  
  function saveMachines() {
    const machines = [];
    machineList.querySelectorAll(".machine").forEach(m => {
      machines.push({
        name: m.children[0].textContent,
        type: m.dataset.type,
        oldVal: m.children[1].value === "" ? "" : parseFloat(m.children[1].value),
        newVal: m.children[2].value === "" ? "" : parseFloat(m.children[2].value)
      });
    });
    localStorage.setItem("machines", JSON.stringify(machines));
  }
  
  function resetCounters() {
    petrolCount = 0;
    dieselCount = 0;
    machineList.querySelectorAll(".machine").forEach(m => {
      const type = m.dataset.type;
      if (type === "Petrol") petrolCount++;
      else dieselCount++;
    });
  }
  
  function renameMachines() {
    let pCount = 0;
    let dCount = 0;
    machineList.querySelectorAll(".machine").forEach(m => {
      const type = m.dataset.type;
      if (type === "Petrol") {
        pCount++;
        m.children[0].textContent = `Petrol ${String.fromCharCode(64 + pCount)}`;
      } else {
        dCount++;
        m.children[0].textContent = `Diesel ${String.fromCharCode(64 + dCount)}`;
      }
    });
  }
  
  // --- Sales Calculation ---
  calculateBtn.addEventListener("click", updateSales);
  
  function updateSales() {
    const machines = machineList.querySelectorAll(".machine");
    let total = 0;
    salesSummary.innerHTML = "";
    
    machines.forEach(machine => {
      const type = machine.dataset.type;
      const oldValRaw = machine.children[1].value;
      const newValRaw = machine.children[2].value;
      
      if (oldValRaw === "" || newValRaw === "") return; // ignore blank readings
      
      const oldVal = parseFloat(oldValRaw);
      const newVal = parseFloat(newValRaw);
      const diff = newVal - oldVal;
      
      if (diff <= 0) return; // ignore zero or negative sale
      
      const rate = type === "Diesel" ? dieselRate : petrolRate;
      const ltr = diff.toFixed(3);
      const sale = Math.round(diff * rate);
      total += sale;
      
      const div = document.createElement("div");
      div.textContent = `${machine.children[0].textContent} ${ltr} ltr = ₹${sale}`;
      salesSummary.appendChild(div);
    });
    
    totalSaleDiv.textContent = `TOTAL Sale = ₹${total}`;
  }
});