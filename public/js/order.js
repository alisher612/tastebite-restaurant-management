
  const qtyInput = document.getElementById('qty');
  const totalEl = document.getElementById('total');

  // Get price from data attribute
  const price = parseFloat(qtyInput.dataset.price) || 0;

  qtyInput.addEventListener('input', () => {
    const qty = parseInt(qtyInput.value) || 1;
    totalEl.innerText = (qty * price).toFixed(2);
  });

    // Form validation for payment method
  const orderForm = document.getElementById('orderForm');
  orderForm.addEventListener('submit', (e) => {
    const paymentSelected = document.querySelector('input[name="paymentMethod"]:checked');
    if (!paymentSelected) {
      e.preventDefault(); // stop form submission
      alert('Please select a payment method.');
    }
  });
