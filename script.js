// Simulação de Estado da Aplicação
const state = {
  cart: [],
  products: [
    { id: '1', title: 'Cyber Adventure', price: 199.90, img: 'https://via.placeholder.com/250' },
    { id: '2', title: 'Space Quest', price: 149.50, img: 'https://via.placeholder.com/250' }
  ]
};

// Renderização do Catálogo
function renderCatalog() {
  const container = document.getElementById('game-catalog');
  container.innerHTML = state.products.map(game => `
    <article class="game-card">
      <img src="${game.img}" alt="Capa do jogo ${game.title}">
      <h3>${game.title}</h3>
      <p class="price">R$ ${game.price.toFixed(2).replace('.', ',')}</p>
      <button onclick="addToCart('${game.id}')" aria-label="Adicionar ${game.title} ao carrinho">
        Comprar
      </button>
    </article>
  `).join('');
}

// Cálculo Assíncrono de Frete (Consumo de API Externa)
async function calculateShipping(cep) {
  try {
    // Exemplo de integração simulada de frete
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await response.json();
    
    if (data.erro) throw new Error("CEP inválido");
    
    // Regra de negócio simulada para valor do frete
    return data.uf === 'SP' ? 15.00 : 25.00;
  } catch (error) {
    console.error("Erro ao calcular frete:", error);
    return null;
  }
}

// Sistema de Quiz Simples
const quizData = [
  { question: "Qual ano foi lançado o primeiro Arcade?", options: ["1971", "1980", "1995"], answer: 0 }
];

function loadQuiz() {
  const q = quizData[0];
  document.getElementById('quiz-question').innerText = q.question;
  const optionsDiv = document.getElementById('quiz-options');
  
  optionsDiv.innerHTML = q.options.map((opt, index) => `
    <button onclick="checkAnswer(${index})">${opt}</button>
  `).join('');
}

window.checkAnswer = (index) => {
  if (index === quizData[0].answer) {
    alert("Resposta Correta! Você ganhou 5% de desconto.");
  } else {
    alert("Tente novamente!");
  }
};

window.addToCart = (productId) => {
  const product = state.products.find(p => p.id === productId);
  state.cart.push(product);
  document.getElementById('cart-count').innerText = state.cart.length;
};

document.addEventListener('DOMContentLoaded', () => {
  renderCatalog();
  loadQuiz();
});
