import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// ==========================================
// 1. CONFIGURAÇÃO DO FIREBASE
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyB4lswlHOLajqrjSyki7dd83ryylaK8ZgE",
    authDomain: "projetonotebook-e0d39.firebaseapp.com",
    projectId: "projetonotebook-e0d39",
    storageBucket: "projetonotebook-e0d39.firebasestorage.app",
    messagingSenderId: "148895697606",
    appId: "1:148895697606:web:8c3fd21000b44d30f3a5c7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Estado da Aplicação
const state = {
  cart: [],
  products: [],
  filteredProducts: [],
  visibleCount: 8, // Limite inicial para Paginação
  itemsPerPage: 8,
  currentSort: 'default',
  shippingCost: 0,
  discountRate: 0,
  currentQuizIndex: 0
};

// ==========================================
// 2. LISTA DE PERGUNTAS DO QUIZ
// ==========================================
const quizQuestions = [
  { question: "Qual o ano de lançamento do clássico 'Chrono Trigger'?", options: ["1995", "1998", "2001"], correct: 0 },
  { question: "Qual o nome do reino principal onde se passa 'The Legend of Zelda'?", options: ["Limgrave", "Hyrule", "Tamriel"], correct: 1 },
  { question: "Qual empresa desenvolveu o jogo 'The Witcher 3: Wild Hunt'?", options: ["Bethesda", "CD Projekt Red", "Capcom"], correct: 1 },
  { question: "Qual é o nome verdadeiro do personagem principal de 'Halo'?", options: ["Master Chief / John-117", "Marcus Fenix", "Commander Shepard"], correct: 0 },
  { question: "Em que ano foi lançado o primeiro PlayStation no Japão?", options: ["1992", "1994", "1996"], correct: 1 },
  { question: "Qual jogo popular popularizou o gênero Battle Royale em 2017?", options: ["Fortnite", "PUBG", "Apex Legends"], correct: 1 },
  { question: "Qual o nome da nave do Capitão Shepard na franquia 'Mass Effect'?", options: ["Enterprise", "Normandy", "Pillar of Autumn"], correct: 1 },
  { question: "Qual é a arma de assinatura de Kratos na franquia original 'God of War'?", options: ["Lâminas do Caos", "Machado Leviatã", "Espada da Matança"], correct: 0 },
  { question: "Qual é o bloco mais resistente de 'Minecraft' no modo Sobrevivência?", options: ["Obsidiana", "Rocha Matriz (Bedrock)", "Bloco de Ferro"], correct: 0 },
  { question: "Em 'Dark Souls', qual é a frase icônica associada a Solaire de Astora?", options: ["Fear the old blood", "Praise the Sun!", "Hesitation is defeat"], correct: 1 },
  { question: "Qual o nome da inteligência artificial vilã da série 'Portal'?", options: ["SHODAN", "GLaDOS", "CORTANA"], correct: 1 },
  { question: "Qual o nome da cidade fictícia onde se passa 'GTA Vice City'?", options: ["Vice City", "Los Santos", "Liberty City"], correct: 0 },
  { question: "Qual criatura é o mascote oficial da franquia 'Final Fantasy'?", options: ["Moogle", "Chocobo", "Slime"], correct: 1 },
  { question: "Qual o nome do planeta onde se passa a maior parte de 'Borderlands'?", options: ["Pandora", "Aegis VII", "Noveria"], correct: 0 },
  { question: "Qual foi o primeiro jogo eletrônico a apresentar o personagem 'Mario'?", options: ["Super Mario Bros.", "Donkey Kong", "Mario Bros."], correct: 1 }
];

// ==========================================
// 3. INTEGRAÇÃO COM A CHEAPSHARK API
// ==========================================
async function fetchGamesFromCheapShark(searchTerm = 'batman') {
  const container = document.getElementById('game-catalog');
  const loadMoreBtn = document.getElementById('load-more-btn');
  
  container.innerHTML = `<p class="empty-catalog-msg">⚡ Buscando jogos no CheapShark...</p>`;
  if (loadMoreBtn) loadMoreBtn.classList.add('hidden');

  try {
    const response = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(searchTerm)}`);
    if (!response.ok) throw new Error("Erro na requisição da API");

    const data = await response.json();

    if (!data || data.length === 0) {
      container.innerHTML = `<p class="empty-catalog-msg">Nenhum jogo encontrado para "${searchTerm}".</p>`;
      return;
    }

    state.products = data.map(game => ({
      id: game.gameID,
      title: game.external,
      category: 'Oferta PC',
      price: parseFloat(game.cheapest) > 0 ? parseFloat(game.cheapest) * 5.2 : 29.90,
      img: game.thumb
    }));

    // Reseta paginação e aplica ordenação atual
    state.visibleCount = state.itemsPerPage;
    applySortingAndRender();

  } catch (error) {
    console.error("Erro na CheapShark API:", error);
    container.innerHTML = `<p class="empty-catalog-msg">Erro ao carregar os jogos. Tente novamente.</p>`;
  }
}

// Lógica de Ordenação e Filtro
function applySortingAndRender() {
  let list = [...state.products];

  if (state.currentSort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.currentSort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (state.currentSort === 'name-asc') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  }

  state.filteredProducts = list;
  renderCatalog();
}

function renderCatalog() {
  const container = document.getElementById('game-catalog');
  const loadMoreBtn = document.getElementById('load-more-btn');

  // Pega apenas os itens visíveis conforme a paginação
  const visibleItems = state.filteredProducts.slice(0, state.visibleCount);

  container.innerHTML = visibleItems.map(game => `
    <article class="game-card">
      <div>
        <img src="${game.img}" alt="Capa do jogo ${game.title}" onerror="this.src='https://picsum.photos/seed/game/300/200'">
        <span class="category-tag">${game.category}</span>
        <h3>${game.title}</h3>
      </div>
      <div>
        <p class="price">R$ ${game.price.toFixed(2).replace('.', ',')}</p>
        <button id="buy-btn-${game.id}" class="btn-primary btn-buy" onclick="addToCart('${game.id}')">
          Comprar
        </button>
      </div>
    </article>
  `).join('');

  // Controla o botão "Carregar Mais"
  if (state.visibleCount < state.filteredProducts.length) {
    loadMoreBtn.classList.remove('hidden');
  } else {
    loadMoreBtn.classList.add('hidden');
  }
}

function setupSortingAndPagination() {
  const sortSelect = document.getElementById('sort-select');
  const loadMoreBtn = document.getElementById('load-more-btn');

  sortSelect.addEventListener('change', (e) => {
    state.currentSort = e.target.value;
    applySortingAndRender();
  });

  loadMoreBtn.addEventListener('click', () => {
    state.visibleCount += state.itemsPerPage;
    renderCatalog();
  });
}

// ==========================================
// 4. QUIZ GAMER
// ==========================================
function setupQuiz() {
  const questionEl = document.getElementById('quiz-question');
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');
  const counterEl = document.getElementById('quiz-counter');
  const nextBtn = document.getElementById('next-quiz-btn');

  function loadQuestion(index) {
    const q = quizQuestions[index];
    counterEl.innerText = `Q${index + 1}/${quizQuestions.length}`;
    questionEl.innerText = q.question;
    feedbackEl.innerText = '';
    nextBtn.classList.add('hidden');

    optionsEl.innerHTML = q.options.map((opt, idx) => `
      <button class="quiz-opt-btn" onclick="checkAnswer(${idx})">${opt}</button>
    `).join('');
  }

  window.checkAnswer = (selectedIdx) => {
    const q = quizQuestions[state.currentQuizIndex];
    const buttons = optionsEl.querySelectorAll('button');
    
    buttons.forEach(btn => btn.disabled = true);

    if (selectedIdx === q.correct) {
      feedbackEl.innerText = "🎉 Correto! Use o cupom CYBER10 no carrinho!";
      feedbackEl.style.color = "var(--blue-neon)";
    } else {
      feedbackEl.innerText = `❌ Incorreto! A resposta certa era: ${q.options[q.correct]}`;
      feedbackEl.style.color = "#ff4d4d";
    }

    nextBtn.classList.remove('hidden');
  };

  nextBtn.addEventListener('click', () => {
    state.currentQuizIndex = (state.currentQuizIndex + 1) % quizQuestions.length;
    loadQuestion(state.currentQuizIndex);
  });

  loadQuestion(0);
}

// ==========================================
// 5. CARRINHO, FRETE E CUPOM
// ==========================================
window.addToCart = async (productId) => {
  const product = state.products.find(p => p.id === productId);
  if (product) {
    state.cart.push(product);
    updateCartUI();

    // FEEDBACK VISUAL NO BOTÃO
    const btn = document.getElementById(`buy-btn-${productId}`);
    if (btn) {
      const originalText = btn.innerText;
      btn.innerText = "✓ Adicionado!";
      btn.classList.add('btn-added');

      setTimeout(() => {
        btn.innerText = originalText;
        btn.classList.remove('btn-added');
      }, 1200);
    }

    try {
      await addDoc(collection(db, "orders"), {
        gameId: product.id,
        title: product.title,
        price: product.price,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  }
};

window.removeFromCart = (index) => {
  state.cart.splice(index, 1);
  updateCartUI();
  renderCartModalItems();
};

function updateCartUI() {
  document.getElementById('cart-count').innerText = state.cart.length;
}

function renderCartModalItems() {
  const container = document.getElementById('cart-items-container');
  const totalPriceEl = document.getElementById('cart-total-price');
  const discountRow = document.getElementById('discount-row');
  const discountPriceEl = document.getElementById('cart-discount-price');

  if (state.cart.length === 0) {
    container.innerHTML = `<p class="empty-cart-msg">Seu carrinho está vazio.</p>`;
    totalPriceEl.innerText = "R$ 0,00";
    discountRow.classList.add('hidden');
    return;
  }

  let itemsTotal = state.cart.reduce((sum, item) => sum + item.price, 0);
  let discountAmount = itemsTotal * state.discountRate;
  let finalTotal = (itemsTotal - discountAmount) + state.shippingCost;

  container.innerHTML = state.cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.title}">
      <div class="cart-item-details">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
      </div>
      <button class="btn-remove-item" onclick="removeFromCart(${index})">Remover</button>
    </div>
  `).join('');

  if (state.discountRate > 0) {
    discountRow.classList.remove('hidden');
    discountPriceEl.innerText = `-R$ ${discountAmount.toFixed(2).replace('.', ',')}`;
  } else {
    discountRow.classList.add('hidden');
  }

  totalPriceEl.innerText = `R$ ${finalTotal.toFixed(2).replace('.', ',')}`;
}

function setupCoupon() {
  const btn = document.getElementById('apply-coupon-btn');
  const input = document.getElementById('coupon-input');
  const result = document.getElementById('coupon-result');

  btn.addEventListener('click', () => {
    const code = input.value.trim().toUpperCase();

    if (code === 'CYBER10') {
      state.discountRate = 0.10;
      result.innerText = "✅ Cupom de 10% aplicado com sucesso!";
      result.style.color = "var(--yellow-neon)";
      renderCartModalItems();
    } else if (code === '') {
      result.innerText = "Por favor, digite um cupom.";
      result.style.color = "#ff4d4d";
    } else {
      result.innerText = "❌ Cupom inválido ou expirado.";
      result.style.color = "#ff4d4d";
    }
  });
}

function setupCartModal() {
  const cartBtn = document.getElementById('cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartModal = document.getElementById('cart-modal');
  const checkoutBtn = document.getElementById('checkout-btn');

  cartBtn.addEventListener('click', () => {
    renderCartModalItems();
    cartModal.classList.remove('hidden');
  });

  closeCartBtn.addEventListener('click', () => cartModal.classList.add('hidden'));
  cartModal.addEventListener('click', (e) => e.target === cartModal && cartModal.classList.add('hidden'));

  checkoutBtn.addEventListener('click', () => {
    if (!state.cart.length) return alert("Seu carrinho está vazio!");
    alert("🎉 Compra realizada com sucesso!");
    state.cart = [];
    state.shippingCost = 0;
    state.discountRate = 0;
    document.getElementById('shipping-result').innerText = '';
    document.getElementById('cep-input').value = '';
    document.getElementById('coupon-result').innerText = '';
    document.getElementById('coupon-input').value = '';
    updateCartUI();
    cartModal.classList.add('hidden');
  });
}

function setupShipping() {
  const btn = document.getElementById('calc-shipping-btn');
  const input = document.getElementById('cep-input');
  const result = document.getElementById('shipping-result');

  btn.addEventListener('click', async () => {
    const cep = input.value.replace(/\D/g, '');
    if (cep.length !== 8) {
      result.innerText = "Informe um CEP válido.";
      result.style.color = "#ff4d4d";
      return;
    }

    result.innerText = "Calculando...";
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (data.erro) throw new Error();
      
      const frete = data.uf === 'SP' ? 15.00 : 25.00;
      state.shippingCost = frete;

      result.innerText = `Frete para ${data.localidade}/${data.uf}: R$ ${frete.toFixed(2).replace('.', ',')}`;
      result.style.color = "var(--blue-neon)";
      renderCartModalItems();
    } catch {
      result.innerText = "Erro ao buscar CEP.";
      result.style.color = "#ff4d4d";
    }
  });
}

// Configurações Adicionais
function setupIntro() {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('skip-intro-btn');
  if (!overlay) return;

  const closeIntro = () => overlay.classList.add('hidden');
  const timer = setTimeout(closeIntro, 4000);

  if (skipBtn) skipBtn.addEventListener('click', () => { clearTimeout(timer); closeIntro(); });
  document.addEventListener('keydown', (e) => e.code === 'Space' && (clearTimeout(timer), closeIntro()));
}

function setupThemeToggle() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeBtn.innerText = isLight ? '☀️ Modo Claro' : '🌙 Modo Escuro';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });

  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-theme');
    themeBtn.innerText = '☀️ Modo Claro';
  }
}

function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const searchTerm = e.target.dataset.term;
      fetchGamesFromCheapShark(searchTerm);
    });
  });

  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');

  const handleSearch = () => {
    const term = searchInput.value.trim();
    if (term) fetchGamesFromCheapShark(term);
  };

  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keyup', (e) => e.key === 'Enter' && handleSearch());
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupIntro();
  setupThemeToggle();
  setupFilters();
  setupSortingAndPagination();
  setupCoupon();
  setupShipping();
  setupQuiz();
  setupCartModal();
  
  // Busca inicial por padrão
  fetchGamesFromCheapShark('batman');
});