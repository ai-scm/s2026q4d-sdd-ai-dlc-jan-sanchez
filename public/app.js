function connectForm(form) {
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-status]');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;

    button.disabled = true;
    status.dataset.state = '';
    status.textContent = 'Guardando…';
    for (const error of form.querySelectorAll('.field-error')) error.textContent = '';
    for (const control of form.querySelectorAll('[aria-invalid]')) control.removeAttribute('aria-invalid');

    const body = Object.fromEntries(new FormData(form));
    if (Object.hasOwn(body, 'rating')) {
      body.rating = body.rating === '' ? undefined : Number(body.rating);
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      status.textContent = result.message;
      if (response.status === 201) {
        form.reset();
      } else {
        status.dataset.state = 'error';
        let firstInvalid;
        for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
          const control = form.elements.namedItem(name);
          if (!(control instanceof HTMLElement)) continue;
          const error = document.getElementById(control.getAttribute('aria-describedby'));
          if (error) error.textContent = message;
          control.setAttribute('aria-invalid', 'true');
          firstInvalid ??= control;
        }
        firstInvalid?.focus();
      }
    } catch {
      status.dataset.state = 'error';
      status.textContent = 'No se pudo confirmar el envío. Comprueba tu conexión e inténtalo de nuevo.';
    } finally {
      button.disabled = false;
    }
  });
}

for (const form of document.querySelectorAll('form')) connectForm(form);
