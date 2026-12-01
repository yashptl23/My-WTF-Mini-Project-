// ---------- DATA ----------
var cart = {};              // { "Burger": {price: 100, qty: 2}, ... }
var FREE_DELIVERY_ABOVE = 200;
var DELIVERY_FEE = 30;

// ---------- ADD TO CART ----------
function addToCart(name, price) {
    if (cart[name]) {
        cart[name].qty++;
    } else {
        cart[name] = { price: price, qty: 1 };
    }
    showCart();
    showToast(name + " added to cart");
}

// ---------- CHANGE QUANTITY ----------
function changeQty(name, change) {
    cart[name].qty += change;
    if (cart[name].qty <= 0) {
        delete cart[name];
    }
    showCart();
}

// ---------- SHOW CART ----------
function showCart() {
    var itemsDiv = document.getElementById("items");
    var html = "";
    var subtotal = 0;
    var count = 0;

    for (var name in cart) {
        var item = cart[name];
        var lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        count += item.qty;

        html += '<div class="cart-item">' +
                    '<div><b>' + name + '</b><small>₹' + item.price + ' each</small></div>' +
                    '<div class="qty">' +
                        '<button onclick="changeQty(\'' + name + '\', -1)">-</button>' +
                        '<span>' + item.qty + '</span>' +
                        '<button onclick="changeQty(\'' + name + '\', 1)">+</button>' +
                    '</div>' +
                    '<div class="item-price">₹' + lineTotal + '</div>' +
                '</div>';
    }

    if (count === 0) {
        itemsDiv.innerHTML = "No items added.";
    } else {
        itemsDiv.innerHTML = html;
    }

    var delivery = 0;
    if (subtotal > 0 && subtotal < FREE_DELIVERY_ABOVE) {
        delivery = DELIVERY_FEE;
    }

    document.getElementById("subtotal").innerText = subtotal;
    document.getElementById("delivery").innerText = (subtotal === 0) ? "₹0" : (delivery === 0 ? "FREE" : "₹" + delivery);
    document.getElementById("total").innerText = subtotal + delivery;
    document.getElementById("cartCount").innerText = count;
}

// ---------- FILTER MENU ----------
function filterMenu(category, btn) {
    var foods = document.querySelectorAll(".food");
    for (var i = 0; i < foods.length; i++) {
        if (category === "all" || foods[i].getAttribute("data-cat") === category) {
            foods[i].classList.remove("hide");
        } else {
            foods[i].classList.add("hide");
        }
    }
    var buttons = document.querySelectorAll(".filter");
    for (var j = 0; j < buttons.length; j++) {
        buttons[j].classList.remove("active");
    }
    btn.classList.add("active");
}

// ---------- PLACE ORDER ----------
function placeOrder() {
    var msg = document.getElementById("message");
    msg.className = "";
    msg.innerText = "";

    // 1. Cart must not be empty
    if (Object.keys(cart).length === 0) {
        msg.className = "err";
        msg.innerText = "Your cart is empty. Please add some food first.";
        return;
    }

    // 2. Validate customer details
    var name = document.getElementById("cName");
    var phone = document.getElementById("cPhone");
    var email = document.getElementById("cEmail");
    var address = document.getElementById("cAddress");
    var payment = document.getElementById("cPayment");

    var fields = [name, phone, email, address];
    for (var i = 0; i < fields.length; i++) {
        fields[i].classList.remove("error");
    }

    var problem = "";
    if (name.value.trim() === "") {
        name.classList.add("error");
        problem = "Please enter your name.";
    } else if (!/^[0-9]{10}$/.test(phone.value.trim())) {
        phone.classList.add("error");
        problem = "Enter a valid 10 digit mobile number.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.classList.add("error");
        problem = "Enter a valid email address.";
    } else if (address.value.trim().length < 10) {
        address.classList.add("error");
        problem = "Please enter your full delivery address.";
    }

    if (problem !== "") {
        msg.className = "err";
        msg.innerText = problem;
        return;
    }

    // 3. Build the order summary
    var itemList = [];
    for (var item in cart) {
        itemList.push(item + " x" + cart[item].qty);
    }
    var orderId = "FH" + Math.floor(1000 + Math.random() * 9000);

    document.getElementById("mName").innerText = name.value.trim();
    document.getElementById("mId").innerText = orderId;
    document.getElementById("mItems").innerText = itemList.join(", ");
    document.getElementById("mTotal").innerText = "₹" + document.getElementById("total").innerText;
    document.getElementById("mPay").innerText = payment.value;
    document.getElementById("mAddr").innerText = address.value.trim();

    document.getElementById("modal").classList.add("show");

    // 4. Reset cart and form
    cart = {};
    showCart();
    document.getElementById("customerForm").reset();
}

function closeModal() {
    document.getElementById("modal").classList.remove("show");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- TOAST ----------
var toastTimer;
function showToast(text) {
    var t = document.getElementById("toast");
    t.innerText = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1500);
}

// ---------- IMAGE FALLBACK (if internet/image fails) ----------
window.addEventListener("load", function () {
    var imgs = document.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
        imgs[i].addEventListener("error", function () {
            this.style.display = "none";
            if (this.parentElement) this.parentElement.style.background = "var(--img-bg)";
        });
    }
});

// ---------- DARK / LIGHT MODE ----------
function updateThemeButton() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    // Show the icon of the mode you will switch TO
    document.getElementById("themeBtn").innerText = dark ? "☀️" : "🌙";
}

function toggleTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    updateThemeButton();
}

updateThemeButton();
showCart();