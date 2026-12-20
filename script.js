
const form = document.getElementById("invoiceForm");

const fields = {
  customer: "outCustomer",
  customerPhone: "outPhone",
  customerEmail: "outEmail",
  apartment: "outApartment",
  location: "outLocation",
  checkin: "outCheckin",
  checkout: "outCheckout",
  notes: "outNotes"
};

let invoiceCounter = Number(localStorage.getItem("dhlInvoiceCounter")) || 1;

function getValue(id) {
  return document.getElementById(id).value.trim();
}

function formatDate(value) {
  if (!value) return "--";

  return new Date(value + "T00:00:00").toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function updateInvoiceNumber() {
  const number = "DHL-" + String(invoiceCounter).padStart(4, "0");
  document.getElementById("outNumber").textContent = number;
}

function updateInvoice() {
  Object.entries(fields).forEach(([inputId, outputId]) => {
    const input = document.getElementById(inputId);
    const output = document.getElementById(outputId);

    output.textContent = input.value.trim() || "--";
  });

  document.getElementById("outDate").textContent =
    new Date().toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  document.getElementById("outAmount").textContent =
    "₦" + Number(getValue("amount") || 0).toLocaleString("en-NG");

  const status = getValue("paymentStatus").toUpperCase();
  const statusOutput = document.getElementById("outStatus");

  statusOutput.textContent = status;

  statusOutput.style.background =
    status === "PAID" ? "#168a45" :
    status === "PART PAYMENT" ? "#d9a936" : "#777";

  statusOutput.style.color = "#fff";

  document.getElementById("outCheckin").textContent =
    formatDate(getValue("checkin"));

  document.getElementById("outCheckout").textContent =
    formatDate(getValue("checkout"));

  updateInvoiceNumber();
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const checkin = getValue("checkin");
  const checkout = getValue("checkout");
  const amount = Number(getValue("amount"));

  if (new Date(checkout) <= new Date(checkin)) {
    alert("Check-out date must be after check-in date.");
    return;
  }

  if (!Number.isFinite(amount) || amount < 0) {
    alert("Please enter a valid booking amount.");
    return;
  }

  updateInvoice();

  alert("Your invoice has been generated successfully!");
});

document.getElementById("printBtn").addEventListener("click", function() {
  if (!form.reportValidity()) return;

  updateInvoice();

  window.print();
});

document.getElementById("whatsappBtn").addEventListener("click", function() {
  if (!form.reportValidity()) return;

  updateInvoice();

  const message = `
DIDIHOMESLAGOS
BOOKING INVOICE

Invoice: ${document.getElementById("outNumber").textContent}

Customer: ${getValue("customer")}
Phone: ${getValue("customerPhone")}
Apartment: ${getValue("apartment")}
Location: ${getValue("location")}

Check-in: ${formatDate(getValue("checkin"))}
Check-out: ${formatDate(getValue("checkout"))}

Amount: ₦${Number(getValue("amount")).toLocaleString("en-NG")}
Payment Status: ${getValue("paymentStatus")}

Thank you for choosing DidiHomesLagos!
  `;

  const url = "https://wa.me/?text=" + encodeURIComponent(message);

  window.open(url, "_blank");
});

// Update preview when information changes
form.addEventListener("input", updateInvoice);
form.addEventListener("change", updateInvoice);

// Initial preview
updateInvoice();

// Increase invoice number after a successful generation
form.addEventListener("submit", function() {
  if (form.checkValidity()) {
    invoiceCounter++;
    localStorage.setItem("dhlInvoiceCounter", invoiceCounter);
  }
});
