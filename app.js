import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "SUA_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Estado Local com Catálogo Expandido de Jogos
const state = {
  cart: [],
  products: [
    { id: '1', title: 'Cyberpunk Neon 2088', price: 199.90, category: 'Sci-Fi', img: 'https://picsum.photos/seed/cyber/300/200' },
    { id: '2', title: 'Shadow Realm RPG', price: 149.50, category: 'RPG', img: 'https://picsum.photos/seed/rpg/300/200' },
    { id: '3', title: 'Speed Racer GT', price: 89.90, category: 'Ação', img: 'https://picsum.photos/seed/race/300/200' },
    { id: '4', title: 'Galactic Odyssey', price: 220.00, category: 'Sci-Fi', img: 'https://picsum.photos/seed/space/300/200' },
    { id: '5', title: 'Kingdom Tactics', price: 129.90, category: 'Estratégia', img: 'https://picsum.photos/seed/tactics/300/200' },
    { id: '6', title: 'Dragon Crest IX', price: 249.90, category: 'RPG', img: 'https://picsum.photos/seed/dragon/300/200' },
    { id: '7', title: 'Aetheria Uncharted', price: 179.00, category: 'Aventura', img: 'https://picsum.photos/seed/adventure/300/200' },
    { id: '8', title: 'Urban Fighter X', price: 119.90, category: 'Ação', img: 'https://picsum.photos/seed/fight/300/200' },
    { id: '9', title: 'Stellar Command', price: 159.90, category: 'Estratégia', img: 'https://picsum.photos/seed/stellar/300/200' },
    { id: '10', title: 'Neon Velocity', price: 99.00, category: 'Ação', img: 'https://picsum.photos/seed/speed/300/200' }
  ],
  filteredProducts: []
};

state.filteredProducts = [...state.products];

// Renderização do Catálogo
function renderCatalog(items = state.filteredProducts) {
  const container = document.getElementById('game-catalog');
  
  if (!items.length) {
    container.innerHTML = `<p style="grid-column: 1/-1;">Nenhum jogo encontrado.</p>`;
    return;
  }

  container.innerHTML = items.map(game => `
    <article class="game-card">
      <div>
        <img src="${game.img}" alt="Capa do jogo ${game.title}">
        <span class="category-tag">${game.category}</span>
        <h3>${game.title}</h3>
      </div>
      <div>
        <p class="price">R$ ${game.price.toFixed(2).replace('.', ',')}</p>
        <button class="btn-primary" style="width: 100%;" onclick="addToCart('${game.id}')" aria-label="Adicionar ${game.title} ao carrinho">
          Comprar
        </button>
      </div>
    </article>
  `).join('');
}

// Alternador do Modo Claro / Escuro
function setupThemeToggle() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  const body = document.body;

  themeBtn.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    const isLight = body.classList.contains('light-theme');

    themeBtn.innerText = isLight ? '☀️ Modo Claro' : '🌙 Modo Escuro';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });

  // Restaurar tema salvo
  if (localStorage.getItem('theme') === 'light') {
    body.classList.add('light-theme');
    themeBtn.innerText = '☀️ Modo Claro';
  }
}

// Lógica do Carrinho
window.addToCart = (productId) => {
  const product = state.products.find(p => p.id === productId);
  if (product) {
    state.cart.push(product);
    document.getElementById('cart-count').innerText = state.cart.length;
  }
};

// Filtros e Busca
function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');

      const category = e.target.dataset.category;
      state.filteredProducts = category === 'all' 
        ? [...state.products] 
        : state.products.filter(p => p.category === category);
      
      renderCatalog();
    });
  });

  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');

  const handleSearch = () => {
    const query = searchInput.value.toLowerCase();
    state.filteredProducts = state.products.filter(p => 
      p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
    );
    renderCatalog();
  };

  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keyup', (e) => e.key === 'Enter' && handleSearch());
}

// Cálculo Assíncrono de Frete (ViaCEP API)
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
      result.innerText = `Frete para ${data.localidade}/${data.uf}: R$ ${frete.toFixed(2).replace('.', ',')}`;
      result.style.color = "var(--blue-neon)";
    } catch {
      result.innerText = "Erro ao buscar CEP.";
      result.style.color = "#ff4d4d";
    }
  });
}

// Quiz Gamer Interativo
const quizData = {
  question: "Qual o ano de lançamento do clássico 'Chrono Trigger'?",
  options: ["1995", "1998", "2001"],
  correct: 0
};

function setupQuiz() {
  document.getElementById('quiz-question').innerText = quizData.question;
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');

  optionsEl.innerHTML = quizData.options.map((opt, idx) => `
    <button onclick="checkQuiz(${idx})">${opt}</button>
  `).join('');

  window.checkQuiz = (idx) => {
    if (idx === quizData.correct) {
      feedbackEl.innerText = "🎉 Correto! Você ganhou R$ 10 de desconto!";
      feedbackEl.style.color = "var(--blue-neon)";
    } else {
      feedbackEl.innerText = "❌ Incorreto. Tente novamente!";
      feedbackEl.style.color = "#ff4d4d";
    }
  };
}

// Inicializar tudo ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
  renderCatalog();
  setupThemeToggle();
  setupFilters();
  setupShipping();
  setupQuiz();
});