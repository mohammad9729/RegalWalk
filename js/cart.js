// ===== RegalWalk Cart Management System =====
let cart = JSON.parse(localStorage.getItem("regalwalk_cart")) || [];

// Initialize on load
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
});

function saveCart() {
  localStorage.setItem("regalwalk_cart", JSON.stringify(cart));
}

function updateCartBadge() {
  const badges = document.querySelectorAll(".cart-badge");
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  badges.forEach((badge) => {
    badge.innerText = totalItems;
    badge.style.display = totalItems > 0 ? "inline-block" : "none";
  });
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: #0f172a;
        color: white;
        padding: 16px 32px;
        border-radius: 100px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 1000;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        font-weight: 600;
    `;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Global API
window.CartSystem = {
  getCart: () => cart,

  addItem: (product) => {
    // Find item with same ID AND same size
    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.size === product.size
    );

    if (existingIndex > -1) {
      cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + 1;
    } else {
      const newItem = {
        ...product,
        quantity: product.quantity || 1
      };
      cart.push(newItem);
    }

    saveCart();
    updateCartBadge();
    showToast(`${product.name}${product.size ? ` (Size: ${product.size})` : ""} added to bag!`);
  },

  removeItem: (index) => {
    if (index > -1 && index < cart.length) {
      const name = cart[index].name;
      cart.splice(index, 1);
      saveCart();
      updateCartBadge();
      showToast(`${name} removed from bag.`);
    }
  },

  updateQty: (index, qty) => {
    if (qty < 1) return;
    if (index > -1 && index < cart.length) {
      cart[index].quantity = qty;
      saveCart();
      updateCartBadge();
    }
  },

  clearCart: () => {
    cart = [];
    saveCart();
    updateCartBadge();
  },

  getTotal: () => {
    return cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  },

  // Order History Logic
  getOrders: (email) => {
    const allOrders = JSON.parse(localStorage.getItem("regalwalk_orders")) || {};
    return allOrders[email] || [];
  },

  addOrder: (email, orderItems, total) => {
    const allOrders = JSON.parse(localStorage.getItem("regalwalk_orders")) || {};
    if (!allOrders[email]) allOrders[email] = [];

    const now = new Date();
    const deliveryDate = new Date();
    deliveryDate.setDate(now.getDate() + 5);

    const newOrder = {
      id: "RW-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      date: now.toLocaleDateString(),
      deliveryDate: deliveryDate.toLocaleDateString(),
      items: orderItems,
      total: total.toFixed(2)
    };

    allOrders[email].push(newOrder);
    localStorage.setItem("regalwalk_orders", JSON.stringify(allOrders));
  }
};
