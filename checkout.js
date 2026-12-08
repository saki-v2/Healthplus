const apiUrl = "http://localhost:3000";

let cartItems = JSON.parse(localStorage.getItem("spatansCart")) || [];

const emptyView = document.getElementById("emptyView");
const checkoutView = document.getElementById("checkoutView");
const confirmationView = document.getElementById("confirmationView");
const checkoutForm = document.getElementById("checkoutForm");
const formFields = document.getElementById("formFields");
const customerNameInput = document.getElementById("customerName");
const customerEmailInput = document.getElementById("customerEmail");
const customerPhoneInput = document.getElementById("customerPhone");
const checkoutError = document.getElementById("checkoutError");
const placeOrderButton = document.getElementById("placeOrderButton");
const checkoutStatus = document.getElementById("checkoutStatus");
const summaryCount = document.getElementById("summaryCount");
const summaryItems = document.getElementById("summaryItems");
const summaryTotal = document.getElementById("summaryTotal");
const confirmationHeading = document.getElementById("confirmationHeading");
const orderReference = document.getElementById("orderReference");
const confirmationItems = document.getElementById("confirmationItems");
const confirmationTotal = document.getElementById("confirmationTotal");

function calculateTotal() {
  let totalPrice = 0;

  cartItems.forEach(function (item) {
    totalPrice = totalPrice + item.price * item.quantity;
  });

  return totalPrice;
}

function showSummary() {
  summaryItems.innerHTML = "";

  let totalQuantity = 0;

  cartItems.forEach(function (item) {
    totalQuantity = totalQuantity + item.quantity;

    const row = document.createElement("li");
    row.innerHTML =
      "<div>" +
      '<p class="summary-item-name">' + item.name + "</p>" +
      '<span class="summary-item-quantity">Quantity: ' + item.quantity + "</span>" +
      "</div>" +
      "<strong>KES " + item.price * item.quantity + "</strong>";

    summaryItems.appendChild(row);
  });

  if (totalQuantity === 1) {
    summaryCount.textContent = "1 item in your order";
  } else {
    summaryCount.textContent = totalQuantity + " items in your order";
  }

  summaryTotal.textContent = "KES " + calculateTotal();
}

function showStartingView() {
  if (cartItems.length === 0) {
    emptyView.hidden = false;
    return;
  }

  checkoutView.hidden = false;
  showSummary();
}

function setSaving(isSaving) {
  formFields.disabled = isSaving;
  placeOrderButton.disabled = isSaving;

  if (isSaving) {
    placeOrderButton.textContent = "Saving your demo order";
    checkoutStatus.textContent = "Saving Please wait";
  } else {
    placeOrderButton.textContent = "Place demo order";
    checkoutStatus.textContent = "Your cart is cleared only after the order is saved";
  }
}

function showConfirmation(order) {
  confirmationHeading.textContent = "Thank you, " + order.customerName;
  orderReference.textContent = order.id;
  confirmationItems.innerHTML = "";

  order.items.forEach(function (item) {
    const row = document.createElement("li");
    row.innerHTML =
      "<span>" + item.name + " x " + item.quantity + "</span>" +
      "<span>KES " + item.price * item.quantity + "</span>";

    confirmationItems.appendChild(row);
  });

  confirmationTotal.textContent = "KES " + order.totalAmount;

  checkoutView.hidden = true;
  confirmationView.hidden = false;
  window.scrollTo(0, 0);
  confirmationHeading.focus();
}

function placeOrder(event) {
  event.preventDefault();

  const order = {
    id: "SPT-" + Date.now(),
    customerName: customerNameInput.value.trim(),
    customerEmail: customerEmailInput.value.trim(),
    customerPhone: customerPhoneInput.value.trim(),
    items: cartItems.map(function (item) {
      return { medicineId: item.id, name: item.name, price: item.price, quantity: item.quantity };
    }),
    totalAmount: calculateTotal(),
    createdAt: new Date().toISOString()
  };

  checkoutError.hidden = true;
  setSaving(true);

  fetch(apiUrl + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order)
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("The order could not be saved");
      }
      return response.json();
    })
    .then(function (savedOrder) {
      localStorage.removeItem("spatansCart");
      cartItems = [];
      showConfirmation(savedOrder);
    })
    .catch(function (error) {
      checkoutError.textContent = "Your order could not be saved Please make sure json-server is running and try again";
      checkoutError.hidden = false;
      setSaving(false);
      console.log(error);
    });
}

checkoutForm.addEventListener("submit", placeOrder);

showStartingView();