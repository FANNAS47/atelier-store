# 🛍️ Atelier — Curated Essentials

A modern, responsive e-commerce frontend built with Vanilla JavaScript and Bootstrap 5. 
This project focuses on a clean, minimal UI with a fully functional shopping cart that persists data using LocalStorage.

🔗 **[Live Demo (GitHub Pages)](https://fannas47.github.io/atelier-store/)**

---

## ✨ Features

- **Responsive Design:** Looks great on mobile, tablet, and desktop.
- **Dynamic Product Rendering:** Products are loaded dynamically from a JavaScript array.
- **Category Filtering:** Filter products by Electronics, Clothing, or Accessories.
- **Live Search:** Search for products instantly by name, brand, or category.
- **Shopping Cart (LocalStorage):** Add, remove, and update quantities. The cart saves your data even if you refresh the page.
- **Free Shipping Progress:** A dynamic progress bar showing how much more you need to spend to get free shipping.
- **Quick View Modal:** Preview product details and add to cart without leaving the page.
- **Toast Notifications:** Beautiful, non-intrusive alerts when you add items to the cart.
- **No Build Tools Required:** Runs directly in the browser.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic markup.
- **CSS3:** Custom properties (variables), Flexbox, and Grid.
- **Vanilla JavaScript (ES6):** DOM manipulation, Array methods, LocalStorage API.
- **Bootstrap 5.3:** Layout, utility classes, Offcanvas (Cart), Modal (Quick View).
- **Bootstrap Icons:** Lightweight SVG icons.

---

## 📂 Project Structure

```text
atelier-store/
│
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom styling and design system
└── js/
    ├── products.js     # Product data array
    └── main.js         # Application logic (Cart, Filters, Search)