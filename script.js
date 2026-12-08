const apiUrl = "http://localhost:3000";

let allMedicines = [];
let cartItems = JSON.parse(localStorage.getItem("spatansCart")) || [];

const medicineList = document.getElementById("medicineList");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const shopMessage = document.getElementById("shopMessage");
const cartButton = document.getElementById("cartButton");
const closeCartButton = document.getElementById("closeCartButton");
const cartPanel = document.getElementById("cartPanel");
const cartCount = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");
const checkoutMessage = document.getElementById("checkoutMessage");

function loadMedicines() {
  fetch(apiUrl + "/medicines")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      allMedicines = data;
      fillCategoryOptions();
      showMedicines();
    })
    .catch(function (error) {
      shopMessage.textContent = "Medicines could not be loaded Please make sure json-server is running";
      console.log(error);
    });
}

function fillCategoryOptions() {
  const categories = [];

  allMedicines.forEach(function (medicine) {
    if (!categories.includes(medicine.category)) {
      categories.push(medicine.category);
    }
  });

  categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
}

function showMedicines() {
  const searchText = searchInput.value.toLowerCase();
  const selectedCategory = categorySelect.value;

  const filteredMedicines = allMedicines.filter(function (medicine) {
    const matchesSearch = medicine.name.toLowerCase().includes(searchText);
    const matchesCategory = selectedCategory === "All" || medicine.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  medicineList.innerHTML = "";

  if (filteredMedicines.length === 0) {
    shopMessage.textContent = "No medicine matches your search";
    return;
  }

  shopMessage.textContent = "";

  filteredMedicines.forEach(function (medicine) {
    const card = document.createElement("div");
    card.className = "medicine-card";

    let prescriptionNote = "";
    if (medicine.requiresPrescription) {
      prescriptionNote = '<p class="prescription-note">Prescription required</p>';
    }

    card.innerHTML =
      '<span class="medicine-category">' + medicine.category + "</span>" +
      "<h3>" + medicine.name + "</h3>" +
      '<p class="medicine-description">' + medicine.description + "</p>" +
      prescriptionNote +
      '<div class="medicine-bottom">' +
      '<span class="medicine-price">KES ' + medicine.price + "</span>" +
      '<button class="add-button" data-id="' + medicine.id + '">Add</button>' +
      "</div>";

    medicineList.appendChild(card);
  });
}

function addToCart(medicineId) {
  const medicine = allMedicines.find(function (item) {
    return item.id === medicineId;
  });

  const existingItem = cartItems.find(function (item) {
    return item.id === medicineId;
  });

  if (existingItem) {
    existingItem.quantity = existingItem.quantity + 1;
  } else {
    cartItems.push({ id: medicine.id, name: medicine.name, price: medicine.price, quantity: 1 });
  }

  checkoutMessage.textContent = "";
  showCart();
}

function changeQuantity(medicineId, change) {
  const item = cartItems.find(function (cartItem) {
    return cartItem.id === medicineId;
  });

  item.quantity = item.quantity + change;

  if (item.quantity <= 0) {
    cartItems = cartItems.filter(function (cartItem) {
      return cartItem.id !== medicineId;
    });
  }

  showCart();
}

function showCart() {
  cartItemsContainer.innerHTML = "";

  let totalPrice = 0;
  let totalQuantity = 0;

  if (cartItems.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
  }

  cartItems.forEach(function (item) {
    totalPrice = totalPrice + item.price * item.quantity;
    totalQuantity = totalQuantity + item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML =
      "<div>" +
      '<p class="cart-item-name">' + item.name + "</p>" +
      '<p class="cart-item-price">KES ' + item.price + "</p>" +
      "</div>" +
      '<div class="quantity-controls">' +
      '<button data-id="' + item.id + '" data-change="-1">-</button>' +
      "<span>" + item.quantity + "</span>" +
      '<button data-id="' + item.id + '" data-change="1">+</button>' +
      "</div>";

    cartItemsContainer.appendChild(row);
  });

  cartTotal.textContent = "KES " + totalPrice;
  cartCount.textContent = totalQuantity;
  localStorage.setItem("spatansCart", JSON.stringify(cartItems));
}

function checkout() {
  if (cartItems.length === 0) {
    checkoutMessage.textContent = "Add a medicine to your cart first";
    return;
  }

  window.location.href = "checkout.html";
}

medicineList.addEventListener("click", function (event) {
  if (event.target.classList.contains("add-button")) {
    addToCart(Number(event.target.dataset.id));
  }
});

cartItemsContainer.addEventListener("click", function (event) {
  if (event.target.dataset.change) {
    changeQuantity(Number(event.target.dataset.id), Number(event.target.dataset.change));
  }
});

searchInput.addEventListener("input", showMedicines);
categorySelect.addEventListener("change", showMedicines);

cartButton.addEventListener("click", function () {
  cartPanel.classList.add("open");
});

closeCartButton.addEventListener("click", function () {
  cartPanel.classList.remove("open");
});

checkoutButton.addEventListener("click", checkout);

const slides = document.querySelectorAll(".slide");
const slideDots = document.querySelectorAll(".carousel-dot");
const previousSlideButton = document.getElementById("previousSlideButton");
const nextSlideButton = document.getElementById("nextSlideButton");
const heroSection = document.getElementById("home");
let currentSlideIndex = 0;
let slideTimer;

function showSlide(slideIndex) {
  currentSlideIndex = (slideIndex + slides.length) % slides.length;

  slides.forEach(function (slide, index) {
    slide.classList.toggle("active", index === currentSlideIndex);
  });

  slideDots.forEach(function (dot, index) {
    dot.classList.toggle("active", index === currentSlideIndex);
  });
}

function restartSlideTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(function () {
    showSlide(currentSlideIndex + 1);
  }, 5000);
}

previousSlideButton.addEventListener("click", function () {
  showSlide(currentSlideIndex - 1);
  restartSlideTimer();
});

nextSlideButton.addEventListener("click", function () {
  showSlide(currentSlideIndex + 1);
  restartSlideTimer();
});

slideDots.forEach(function (dot) {
  dot.addEventListener("click", function () {
    showSlide(Number(dot.dataset.slide));
    restartSlideTimer();
  });
});

heroSection.addEventListener("mouseenter", function () {
  clearInterval(slideTimer);
});

heroSection.addEventListener("mouseleave", restartSlideTimer);

restartSlideTimer();

loadMedicines();
showCart();