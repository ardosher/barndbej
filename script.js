(function () {
  // Elementlarni qulay usulda olish uchun yordamchi funksiyalar
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  // --- 1. Foydalanuvchi autentifikatsiyasi (Kirish/Chiqish) ---
  const authSection = $('#authSection');
  const userSection = $('#userSection');
  const profileLink = $('#profileLink');
  const logoutBtn = $('#logoutBtn');

  function checkAuth() {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user.name) {
        // Foydalanuvchi tizimga kirgan bo'lsa
        if (authSection) authSection.style.display = 'none';
        if (userSection) {
          userSection.style.display = 'flex';
          profileLink.textContent = user.name;
          profileLink.href = 'profil.html';
        }
      } else {
        // Foydalanuvchi tizimga kirmagan bo'lsa
        if (authSection) authSection.style.display = 'flex';
        if (userSection) userSection.style.display = 'none';
      }
    } catch (e) {
      console.error('Auth check failed:', e);
      // Agar xatolik bo'lsa, standart holatni ko'rsatish
      if (authSection) authSection.style.display = 'flex';
      if (userSection) userSection.style.display = 'none';
    }
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('user');
      localStorage.removeItem('cartData'); // Chiqishda savatchani ham tozalash
      window.location.reload(); // Sahifani yangilash
    });
  }

  // --- 2. Savatcha (Cart) logikasi ---
  const cartBtn = $('#cartBtn');
  const cartCountSpan = $('#cartCount');
  const drawer = $('#drawer');
  const drawerClose = $('#drawerClose');
  const overlay = $('#overlay');
  const cartItemsContainer = $('#cartItems');
  const cartTotalEl = $('#cartTotal');
  const checkoutBtn = $('#checkoutBtn');

  // Savatchani xavfsiz yuklash (xatolik bo'lsa bo'sh array qaytaradi)
  let cart = [];
  try {
    const storedCart = localStorage.getItem('cartData');
    cart = storedCart ? JSON.parse(storedCart) : [];
    if (!Array.isArray(cart)) cart = []; // Agar array bo'lmasa, tozalanadi
  } catch (e) {
    console.error("Savatcha ma'lumotlari buzilgan, tozalandi:", e);
    cart = [];
    localStorage.removeItem('cartData');
  }

  function openDrawer() {
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.classList.add('show');
  }

  function closeDrawer() {
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
  }

  function updateCartUI() {
    if (!cartItemsContainer) return;

    // Headerdagi savatcha sonini yangilash
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountSpan) cartCountSpan.textContent = totalItems;

    // Savatcha ichini yangilash
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<p style="text-align:center; color: var(--muted);">Savatchangiz bo‘sh</p>';
    } else {
      cart.forEach((item, index) => {
        total += item.price * item.qty;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
          <div class="cart-item-info" style="flex: 1;">
            <span>${item.title} (x${item.qty})</span>
            <div style="font-size: 12px; color: var(--muted);">${item.price.toLocaleString()} so'm</div>
          </div>
          <strong>${(item.price * item.qty).toLocaleString()} so'm</strong>
          <button class="remove-item" data-index="${index}" aria-label="O'chirish">✕</button>
        `;
        cartItemsContainer.appendChild(div);
      });
    }

    if (cartTotalEl) cartTotalEl.textContent = total.toLocaleString();
  }

  function addToCart(product) {
    const existingItem = cart.find((item) => item.title === product.title);
    if (existingItem) {
      existingItem.qty++;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    localStorage.setItem('cartData', JSON.stringify(cart));
    updateCartUI();

    // Tugmani titratish effekti
    if (cartBtn) {
      cartBtn.classList.add('shake');
      setTimeout(() => cartBtn.classList.remove('shake'), 500);
    }
  }

  // Savatcha uchun event listener'lar
  if (cartBtn) cartBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer());
  // Overlay bosilganda barcha ochiq oynalarni (savatcha, menyu) yopish
  if (overlay) {
    overlay.addEventListener('click', () => {
      closeDrawer();
      closeMobileMenu();
    });
  }

  // Mahsulotlarni savatchaga qo'shish (event delegation)
  document.body.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add');
    if (addBtn) {
      const title = addBtn.dataset.title;
      const price = parseInt(addBtn.dataset.price, 10);
      if (title && !isNaN(price)) {
        addToCart({ title, price });
      }
    }
  });

  // Savatchadan mahsulotni o'chirish
  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-item')) {
        const index = parseInt(e.target.dataset.index, 10);
        cart.splice(index, 1);
        localStorage.setItem('cartData', JSON.stringify(cart));
        updateCartUI();
      }
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) {
        alert('Buyurtma berish uchun avval tizimga kiring.');
        window.location.href = 'royhat.html';
        return;
      }
      if (cart.length === 0) {
        alert('Savatcha bo‘sh!');
        return;
      }
      window.location.href = 'buyurtmarasmiy.html';
    });
  }

  // --- 3. Mega Menu ---
  const megaBtn = $('.has-mega');
  const megaMenu = $('#mega');

  if (megaBtn && megaMenu) {
    megaBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      megaMenu.classList.toggle('show');
    });
    document.addEventListener('click', (e) => {
      if (!megaMenu.contains(e.target) && !megaBtn.contains(e.target)) {
        megaMenu.classList.remove('show');
      }
    });
  }

  // --- 4. Hero Slider ---
  const heroImages = $$('.hero-img');
  let currentHeroIndex = 0;

  function showNextHero() {
    if (heroImages.length > 1) {
      heroImages[currentHeroIndex].classList.remove('current');
      currentHeroIndex = (currentHeroIndex + 1) % heroImages.length;
      heroImages[currentHeroIndex].classList.add('current');
    }
  }

  if (heroImages.length > 1) {
    setInterval(showNextHero, 5000); // Har 5 sekundda rasm almashadi
  }

  // --- 5. Newsletter (Obuna) ---
  const newsletterForm = $('#newsletter');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = $('#email');
      if (emailInput && emailInput.value) {
        alert(`Rahmat! ${emailInput.value} manziliga yangiliklar yuboriladi.`);
        emailInput.value = '';
      }
    });
  }

  // --- Sahifa yuklanganda ishga tushadigan funksiyalar ---
  checkAuth();
  updateCartUI();

  // --- 6. Mahsulotlarni Saralash (Sorting) ---
  const sortSelect = $('#sortProducts');
  const productsGrid = $('.products');

  if (sortSelect && productsGrid) {
    sortSelect.addEventListener('change', () => {
      const sortValue = sortSelect.value;
      // Barcha card elementlarini arrayga o'tkazamiz
      const cards = Array.from(productsGrid.querySelectorAll('.card'));

      cards.sort((a, b) => {
        const priceA = parseInt(a.querySelector('.add').dataset.price);
        const priceB = parseInt(b.querySelector('.add').dataset.price);

        if (sortValue === 'low') return priceA - priceB; // Arzonroq
        if (sortValue === 'high') return priceB - priceA; // Qimmatroq
        return 0; // Default
      });

      // Qayta joylash
      productsGrid.innerHTML = '';
      cards.forEach((card) => productsGrid.appendChild(card));
    });
  }

  // --- 7. Mahsulot Batafsil Sahifasi (Product Page) ---
  // Agar hozir product.html sahifasida bo'lsak
  if (window.location.pathname.includes('product.html')) {
    const params = new URLSearchParams(window.location.search);
    const title = params.get('title');
    const price = params.get('price');
    const img = params.get('img');

    if (title) {
      $('#pTitle').textContent = decodeURIComponent(title);
      $('#pPrice').textContent = parseInt(price).toLocaleString() + " so'm";
      $('#pImg').src = decodeURIComponent(img);
      // Tugmani sozlash
      const addBtn = $('.add');
      addBtn.dataset.title = decodeURIComponent(title);
      addBtn.dataset.price = price;
    }
  }

  // --- 8. Barcha kartalarni bosiladigan (Clickable) qilish ---
  document.querySelectorAll('.card').forEach((card) => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      // Agar "Savatchaga qo'shish" tugmasi bosilgan bo'lsa, sahifa almashmasin
      if (e.target.classList.contains('add')) return;

      const btn = card.querySelector('.add');
      const title = encodeURIComponent(btn.dataset.title);
      const price = btn.dataset.price;
      const img = encodeURIComponent(
        card.querySelector('img').getAttribute('src')
      );

      window.location.href = `product.html?title=${title}&price=${price}&img=${img}`;
    });
  });

  // --- 9. Qidiruv (Search) tizimi ---
  const searchInputs = $$('.search');
  if (searchInputs.length > 0) {
    searchInputs.forEach((input) => {
      input.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase().trim();
        const cards = $$('.card'); // Sahifadagi barcha mahsulot kartalari

        cards.forEach((card) => {
          const title = card.querySelector('h3').textContent.toLowerCase();
          // Agar qidiruv so'zi bo'lsa va sarlavhada topilmasa yashiramiz
          if (term && !title.includes(term)) {
            card.style.display = 'none';
          } else {
            card.style.display = 'block'; // Aks holda ko'rsatamiz
          }
        });
      });
    });
  }

  // --- 10. O'xshash mahsulotlar (Product Page uchun) ---
  const relatedContainer = $('#relatedProducts');
  if (relatedContainer) {
    const mockRelated = [
      { title: 'Klassik Kostyum', price: 1500000, img: './images/kastyum.jpg' },
      {
        title: 'Oq Ko‘ylak',
        price: 350000,
        img: './images/cske7kjvgbkipf22c7ug.jpg',
      },
      { title: 'Loafer Tufli', price: 890000, img: './images/optimize.webp' },
      { title: 'Trench Palto', price: 1200000, img: './images/palto.avif' },
    ];

    mockRelated.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'card';
      article.innerHTML = `
        <img src="${item.img}" alt="${item.title}">
        <div class="body">
          <h3>${item.title}</h3>
          <div class="price"><span class="new">${item.price.toLocaleString()} so‘m</span></div>
          <button class="add" data-title="${item.title}" data-price="${item.price}">Savatchaga qo‘shish</button>
        </div>
      `;
      // Bosilganda shu mahsulot sahifasiga o'tish
      article.style.cursor = 'pointer';
      article.addEventListener('click', (e) => {
        if (e.target.classList.contains('add')) return;
        window.location.href = `product.html?title=${encodeURIComponent(item.title)}&price=${item.price}&img=${encodeURIComponent(item.img)}`;
      });

      relatedContainer.appendChild(article);
    });
  }

  // --- 11. Mobil menyu (Hamburger) ---
  const hamburgerBtn = $('#hamburgerBtn');
  const mainMenu = $('#mainMenu');

  function closeMobileMenu() {
    if (mainMenu && mainMenu.classList.contains('open')) {
      mainMenu.classList.remove('open');
      overlay.classList.remove('show');
      hamburgerBtn.innerHTML = '☰';
      hamburgerBtn.setAttribute('aria-expanded', 'false');
    }
  }

  if (hamburgerBtn && mainMenu) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mainMenu.classList.toggle('open');
      overlay.classList.toggle('show', isOpen);
      hamburgerBtn.innerHTML = isOpen ? '&times;' : '☰';
      hamburgerBtn.setAttribute('aria-expanded', isOpen);
    });
  }
})();
