const basePrice = 25;

const fillingPrices = {
  empty: 0,
  chocolates: 6,
  sweets: 10,
  own: 0,
};

const fillingNames = {
  empty: "Empty heart",
  chocolates: "Chocolate selection",
  sweets: "Chocolate & sweets",
  own: "Your own gift",
};

const boxForm = document.getElementById("boxForm");
const quantityInput = document.getElementById("quantity");
const dateInput = document.getElementById("date");
const reviewDialog = document.getElementById("reviewDialog");
const reviewContent = document.getElementById("reviewContent");
const photoButtons = document.querySelectorAll(".photo-choice");

// Turn a number into a price, such as £25.
function formatPrice(amount) {
  return "£" + amount.toFixed(0);
}

// Read the form, keep the quantity between 1 and 20, and calculate the total.
function getBoxDetails() {
  let quantity = Number(quantityInput.value);

  if (!Number.isFinite(quantity) || quantity < 1) {
    quantity = 1;
  }

  if (quantity > 20) {
    quantity = 20;
  }

  quantityInput.value = quantity;

  const heart = document.querySelector('input[name="heart"]:checked').value;
  const filling = document.querySelector('input[name="filling"]:checked').value;
  const method = document.querySelector('input[name="method"]:checked').value;

  return {
    heart: heart,
    filling: filling,
    quantity: quantity,
    total: (basePrice + fillingPrices[filling]) * quantity,
    method: method,
    date: dateInput.value,
    message: document.getElementById("message").value,
    gift: document.getElementById("giftDescription").value,
  };
}

// Update the prices, photo, and gift fields whenever the form changes.
function updateSummary() {
  const box = getBoxDetails();

  document.getElementById("selection").textContent =
    box.heart + " · " + fillingNames[box.filling];
  document.getElementById("base").textContent = formatPrice(
    basePrice * box.quantity,
  );
  document.getElementById("extras").textContent = formatPrice(
    fillingPrices[box.filling] * box.quantity,
  );
  document.getElementById("extrasLabel").textContent =
    fillingNames[box.filling];
  document.getElementById("count").textContent = box.quantity;
  document.getElementById("total").textContent = formatPrice(box.total);

  const summaryImage = document.getElementById("summaryImage");

  if (box.heart === "White heart") {
    summaryImage.src = "assets/white-heart.jpeg";
  } else {
    summaryImage.src = "assets/red-heart.jpeg";
  }

  summaryImage.alt = "Selected " + box.heart.toLowerCase() + " gift box";

  const giftNote = document.getElementById("giftNote");
  const giftField = document.getElementById("giftField");

  if (box.filling === "own") {
    giftNote.classList.remove("hidden");
    giftField.classList.remove("hidden");
  } else {
    giftNote.classList.add("hidden");
    giftField.classList.add("hidden");
  }
}

// Remove one box and refresh the summary.
function decreaseQuantity() {
  quantityInput.value = Number(quantityInput.value) - 1;
  updateSummary();
}

// Add one box and refresh the summary.
function increaseQuantity() {
  quantityInput.value = Number(quantityInput.value) + 1;
  updateSummary();
}

// Allow dates at least three days from today so there is time to prepare the box.
function setMinimumDate() {
  const earliestDate = new Date();
  earliestDate.setDate(earliestDate.getDate() + 3);

  const year = earliestDate.getFullYear();
  let month = String(earliestDate.getMonth() + 1);
  let day = String(earliestDate.getDate());

  if (month.length === 1) {
    month = "0" + month;
  }

  if (day.length === 1) {
    day = "0" + day;
  }

  dateInput.min = year + "-" + month + "-" + day;
}

// Show the heart photo chosen by the customer and highlight its button.
function changeHeartPhoto(event) {
  const clickedButton = event.currentTarget;
  const heroImage = document.getElementById("heroImage");
  let heartColour = "Red";

  if (clickedButton.dataset.photo === "white") {
    heroImage.src = "assets/white-heart.jpeg";
    heartColour = "White";
  } else {
    heroImage.src = "assets/red-heart.jpeg";
  }

  heroImage.alt =
    heartColour +
    " Valentine's chocolate smash heart in a gift box with a wooden hammer";

  for (let i = 0; i < photoButtons.length; i++) {
    const button = photoButtons[i];

    if (button === clickedButton) {
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
    } else {
      button.classList.remove("active");
      button.setAttribute("aria-pressed", "false");
    }
  }
}

// Close the review or demo completion window.
function closeReview() {
  reviewDialog.close();
}

// Close the window when the customer clicks on the background outside it.
function closeWhenOutside(event) {
  if (event.target !== reviewDialog) {
    return;
  }

  const bounds = reviewDialog.getBoundingClientRect();
  const outsideHorizontally =
    event.clientX < bounds.left || event.clientX > bounds.right;
  const outsideVertically =
    event.clientY < bounds.top || event.clientY > bounds.bottom;

  if (outsideHorizontally || outsideVertically) {
    closeReview();
  }
}

// Add a label and value to the review, using textContent to safely display user input.
function addReviewRow(label, value) {
  const row = document.createElement("div");
  const rowLabel = document.createElement("dt");
  const rowValue = document.createElement("dd");

  rowLabel.textContent = label;
  rowValue.textContent = value;
  row.appendChild(rowLabel);
  row.appendChild(rowValue);
  document.getElementById("reviewDetails").appendChild(row);

  return rowValue;
}

// Show the customer's choices in a review window without placing a real order.
function showReview(event) {
  event.preventDefault();
  const box = getBoxDetails();
  const preferredDate = new Date(box.date + "T12:00:00");
  const dateText = preferredDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  reviewContent.innerHTML = `
    <p class="eyebrow">ONE LAST LOOK</p>
    <h2>Your surprise, ready to review.</h2>
    <dl id="reviewDetails"></dl>
    <p class="caption" id="reviewNotice"></p>
    <button class="button full" id="confirmDemo">Complete demo order</button>
    <button class="button full" id="editBox">Back to editing</button>
  `;

  addReviewRow("Heart", box.heart);
  addReviewRow("Inside", fillingNames[box.filling]);
  addReviewRow("Boxes", box.quantity);
  addReviewRow("Preferred date", dateText);
  addReviewRow("Method", box.method);

  if (box.message !== "") {
    addReviewRow("Gift message", box.message);
  }

  if (box.filling === "own" && box.gift !== "") {
    addReviewRow("Your gift", box.gift);
  }

  const subtotalRow = addReviewRow("Subtotal", "");
  const subtotalPrice = document.createElement("strong");
  subtotalPrice.textContent = formatPrice(box.total);
  subtotalRow.appendChild(subtotalPrice);

  let notice =
    "This is a prototype. No payment will be taken and no real order will be sent.";

  if (box.method === "Delivery") {
    notice = "Delivery charges are confirmed separately. " + notice;
  }

  document.getElementById("reviewNotice").textContent = notice;
  document
    .getElementById("confirmDemo")
    .addEventListener("click", completeDemoOrder);
  document.getElementById("editBox").addEventListener("click", closeReview);
  reviewDialog.showModal();
}

// Show a completion message for the demo; no real order is sent.
function completeDemoOrder() {
  reviewContent.innerHTML = `
    <div class="success-mark">♡</div>
    <p class="eyebrow">YOUR SURPRISE IS PLANNED</p>
    <h2>Made for someone special.</h2>
    <p>You’ve completed the demo order flow. No real order has been placed.</p>
    <button class="button full" id="continue">Continue creating</button>
  `;

  document.getElementById("continue").addEventListener("click", closeReview);
}

// Show the demo enquiry message without sending the form.
function previewEnquiry(event) {
  event.preventDefault();
  document.getElementById("contactStatus").textContent =
    "Your enquiry is ready in this demo. Nothing has been sent; we’ll connect the real contact details later.";
}

// Connect the page's buttons and forms to the functions above.
boxForm.addEventListener("input", updateSummary);
boxForm.addEventListener("change", updateSummary);
boxForm.addEventListener("submit", showReview);
document.getElementById("minus").addEventListener("click", decreaseQuantity);
document.getElementById("plus").addEventListener("click", increaseQuantity);
document.querySelector(".close").addEventListener("click", closeReview);
reviewDialog.addEventListener("click", closeWhenOutside);
document
  .getElementById("contactForm")
  .addEventListener("submit", previewEnquiry);

for (let i = 0; i < photoButtons.length; i++) {
  photoButtons[i].addEventListener("click", changeHeartPhoto);
}

// Set up the date field and summary when the page first loads.
setMinimumDate();
updateSummary();
