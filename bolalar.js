// bolalar.js

// Elementlarni olish
const cartBtn = document.getElementById("cartBtn");
const drawer = document.getElementById("drawer");
const drawerClose = document.getElementById("drawerClose");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

// Savatcha ma'lumotlari
let cart = [];

// Savatchani ochish
cartBtn.addEventListener("click", () => {
  drawer.classList.add("open");
  overlay.classList.add("show");
});

// Savatchani yopish
drawerClose.addEventListener("click", closeDrawer);
overlay.addEventListener("click", closeDrawer);

function closeDrawer() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}

// "Savatchaga qo‘shish" tugmalari
document.querySelectorAll(".add").forEach(btn => {
  btn.addEventListener("click", () => {
    const title = btn.dataset.title;
    const price = parseInt(btn.dataset.price);

    // mahsulotni savatchaga qo‘shish
    cart.push({ title, price });
    updateCart();
  });
});

// Savatchani yangilash
function updateCart() {
  cartItems.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <span>${item.title}</span>
      <span>${item.price.toLocaleString()} so‘m</span>
      <button class="remove" data-index="${index}">❌</button>
    `;
    cartItems.appendChild(div);
  });

  cartTotal.textContent = total.toLocaleString();

  // O‘chirish tugmasi ishlashi
  document.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      cart.splice(index, 1);
      updateCart();
    });
  });
}

// Buyurtma berish
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Savatcha bo‘sh!");
    return;
  }
  alert("Buyurtmangiz qabul qilindi ✅");
  cart = [];
  updateCart();
  closeDrawer();
});

// bolalar.js

const cartBtn = document.getElementById("cartBtn");
const drawer = document.getElementById("drawer");
const drawerClose = document.getElementById("drawerClose");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

let cart = [];

// Savatchani ochish
cartBtn.addEventListener("click", () => {
  drawer.classList.add("open");
  overlay.classList.add("show");
});

// Savatchani yopish
drawerClose.addEventListener("click", closeDrawer);
overlay.addEventListener("click", closeDrawer);

function closeDrawer() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}

// Mahsulot qo‘shish
document.querySelectorAll(".add").forEach(btn => {
  btn.addEventListener("click", () => {
    const title = btn.dataset.title;
    const price = parseInt(btn.dataset.price);

    cart.push({ title, price });
    updateCart();
  });
});

// Savatchani yangilash
function updateCart() {
  cartItems.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <span>${item.title}</span>
      <span>${item.price.toLocaleString()} so‘m</span>
      <button class="remove" data-index="${index}">❌</button>
    `;
    cartItems.appendChild(div);
  });

  cartTotal.textContent = total.toLocaleString();

  document.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      cart.splice(index, 1);
      updateCart();
    });
  });
}

// Buyurtma berish
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Savatcha bo‘sh!");
    return;
  }
  alert("Buyurtmangiz qabul qilindi ✅");
  cart = [];
  updateCart();
  closeDrawer();
});


// bolalar.js
(function(){
  const KEY = 'kanzora_products_v1';
  const container = document.getElementById('productsContainer');
  if(!container) return;

  // LocalStorage dan ma'lumotlarni olish
  function loadItems(){
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  }

  // Faqat "kids" kategoriyasini olish
  const items = loadItems().filter(i => i.category === 'kids');
  
  if(items.length === 0){
    container.innerHTML = '<p>Mahsulotlar hozircha yo‘q</p>';
    return;
  }

  // Mahsulotlarni chiqarish
  container.innerHTML = items.map(p => `
    <article class="card kids-card">
      ${p.promo ? `<div class="badge">${p.promo}</div>` : ''}
      <img src="${p.img || 'https://via.placeholder.com/400x300'}" alt="">
      <div class="body">
        <h3>${p.title}</h3>
        <div class="price"><span class="new">${p.price.toLocaleString()} so‘m</span></div>
        <button class="add" data-title="${p.title}" data-price="${p.price}">Savatchaga qo‘shish</button>
      </div>
    </article>
  `).join('');
})();


