// Cart structure: [{ product, price, qty, img }]
function getCart(){ try{ return JSON.parse(localStorage.getItem('goeats_cart')) || []; } catch(e){ return []; } }
function saveCart(cart){ localStorage.setItem('goeats_cart', JSON.stringify(cart)); }

function showAlert(text){ const el = document.getElementById('cart-alert'); if(!el) return; el.textContent = text || '✔️ Agregado al carrito'; el.style.display='block'; setTimeout(()=> el.style.display='none',1400); }

function addToCart(product, price, img){
  price = Number(price) || 0;
  const cart = getCart();
  // find by product name
  const existing = cart.find(it => it.product === product);
  if(existing){ existing.qty = (existing.qty||1) + 1; }
  else{ cart.push({ product: product, price: price, qty: 1, img: img || '' }); }
  saveCart(cart);
  renderCart(); renderMiniCart();
  showAlert('✔️ ' + product + ' agregado');
}

// NUEVA FUNCIÓN: Actualiza la cantidad directamente desde el input
function updateItemQuantity(index, newQty){
  let cart = getCart();
  let quantity = parseInt(newQty);
  
  if(isNaN(quantity) || quantity <= 0){
    // Si la cantidad es inválida o cero, eliminamos el ítem
    cart.splice(index, 1);
  } else {
    // Si la cantidad es válida, la actualizamos
    cart[index].qty = quantity;
  }
  
  saveCart(cart);
  renderCart(); 
  renderMiniCart();
}

// Función para aumentar la cantidad de un ítem (ahora solo suma 1 y llama a updateItemQuantity)
function increaseItem(index){
  const cart = getCart();
  if(!cart[index]) return;
  updateItemQuantity(index, cart[index].qty + 1);
}

// Función para disminuir la cantidad de un ítem o lo elimina (ahora llama a updateItemQuantity)
function decreaseItem(index){
  const cart = getCart();
  if(!cart[index]) return;
  // Al pasar qty - 1, updateItemQuantity se encargará de eliminarlo si llega a 0
  updateItemQuantity(index, cart[index].qty - 1);
}

function renderCart(){
  const cart = getCart();
  const list = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const cardPayTotalEl = document.getElementById('card-pay-total'); 
  if(!list || !totalEl) return;
  list.innerHTML = '';
  let total = 0;
  cart.forEach((it, idx)=>{
    const li = document.createElement('li');
    const priceLine = (it.price * it.qty).toLocaleString();
    li.innerHTML = `
      <div class="item-meta">
        <img src="${it.img||'https://i.imgur.com/pGZQBM6.png'}" alt="${it.product}" />
        <div>
          <div style="font-weight:700;">${it.product}</div>
          <div style="color:#bbb; font-size:13px;">$${(it.price).toLocaleString()} c/u</div>
        </div>
      </div>
      <div class="item-actions">
        <input type="number" 
               class="qty-input" 
               value="${it.qty}" 
               min="1" 
               onchange="updateItemQuantity(${idx}, this.value)">

        <button class="qty-btn" onclick="increaseItem(${idx})">+</button>
        <button class="qty-btn" onclick="decreaseItem(${idx})">–</button>
        <div style="font-weight:800; min-width: 60px; text-align: right;">$${priceLine}</div>
      </div>
    `;
    list.appendChild(li);
    total += it.price * it.qty;
  });
  totalEl.textContent = total.toLocaleString();
  if (cardPayTotalEl) {
    cardPayTotalEl.textContent = total.toLocaleString(); 
  }
}

function renderMiniCart(){
  const container = document.getElementById('mini-cart');
  if(!container) return;
  const cart = getCart();
  if(cart.length===0){ container.innerHTML = '<div style="color:#bbb;">Tu carrito está vacío</div>'; return; }
  let html = '<ul style="list-style:none; padding-left:0;">';
  cart.slice(0,3).forEach(it=>{ html += `<li style="display:flex; justify-content:space-between; padding:6px 0;"><span>${it.product} x${it.qty}</span><span>$${(it.price*it.qty).toLocaleString()}</span></li>`; });
  if(cart.length>3) html += `<li style="color:#bbb; padding-top:6px;">+ ${cart.length-3} más...</li>`;
  html += '</ul>';
  container.innerHTML = html;
}

function payWhatsApp(){
  const cart = getCart();
  if(cart.length===0){ showAlert('Tu carrito está vacío'); return; }
  let msg = 'Hola, quiero realizar el siguiente pedido:%0A';
  cart.forEach(it=>{ msg += `${it.product} x${it.qty} - $${(it.price*it.qty).toLocaleString()}%0A`; });
  msg += `Total: $${document.getElementById('cart-total').textContent}`;
  window.open('https://wa.me/573212213087?text='+msg, '_blank');
}

function toggleCardForm(){
  const f = document.getElementById('card-form');
  if(!f) return;
  f.style.display = f.style.display === 'block' ? 'none' : 'block';
}

// FUNCIONES DEL MODAL DE DESCRIPCIÓN 
function showModal(product, price, img, description){
  const overlay = document.getElementById('product-modal-overlay');
  if(!overlay) return;

  // Llenar el contenido del modal
  document.getElementById('modal-title').textContent = product;
  document.getElementById('modal-img').src = img;
  document.getElementById('modal-description').textContent = description;
  document.getElementById('modal-price').textContent = '$' + price.toLocaleString();

  // Asignar la función addToCart al botón del modal con los datos del producto
  const addBtn = document.getElementById('modal-add-btn');
  addBtn.onclick = function() {
    addToCart(product, price, img);
    closeModal(); 
  };
  
  // Añadir clase 'open' para activar la animación de CSS
  overlay.classList.add('open');
}

function closeModal(){
  const overlay = document.getElementById('product-modal-overlay');
  if(overlay) {
    // Quitar clase 'open' para activar la animación de cierre de CSS
    overlay.classList.remove('open');
  }
}
// FIN FUNCIONES DEL MODAL DE DESCRIPCIÓN


// Lógica de vaciado de carrito real 
function performClearCart(){
  saveCart([]);
  renderCart();
  renderMiniCart();
  showAlert('🗑️ Carrito vacío');
  closeClearCartModal(); 
}

// Función para mostrar la ventana de confirmación de VACIAR CARRITO
function promptClearCart(){
    const overlay = document.getElementById('clear-cart-modal-overlay');
    if (overlay) {
        overlay.classList.add('open');
    }
}

// Función para cerrar la ventana de confirmación de VACIAR CARRITO
function closeClearCartModal(){
    const overlay = document.getElementById('clear-cart-modal-overlay');
    if (overlay) {
        overlay.classList.remove('open');
    }
}

// NUEVA FUNCIÓN: Muestra el modal de aviso de PAGO EN DESARROLLO
function promptCardNotReady(){
  const overlay = document.getElementById('card-not-ready-modal-overlay');
  if (overlay) {
      overlay.classList.add('open');
  }
}

// NUEVA FUNCIÓN: Cierra el modal de aviso de PAGO EN DESARROLLO
function closeCardNotReadyModal(){
  const overlay = document.getElementById('card-not-ready-modal-overlay');
  if (overlay) {
      overlay.classList.remove('open');
  }
}


// on load render
document.addEventListener('DOMContentLoaded', ()=>{ renderCart(); renderMiniCart(); });

// Función para añadir la barra "/" automáticamente en el campo MM/AA
document.addEventListener('DOMContentLoaded', function() {
  const expiryInput = document.getElementById('expiry-date-input');

  if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
      const input = e.target.value.replace(/\D/g, '');
      if (input.length >= 2) {
        e.target.value = input.substring(0, 2) + '/' + input.substring(2, 4);
      } else {
        e.target.value = input;
      }
    });
  }
});