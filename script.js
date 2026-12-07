const form = document.querySelector('form');

function cpfValido(valor) {
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(valor)) return false;
  const digitos = Array.from(valor.replace(/\D/g, ''), Number);
  if (digitos.every(digito => digito === digitos[0])) return false;

  for (const posicao of [9, 10]) {
    const soma = digitos.slice(0, posicao).reduce(
      (total, digito, indice) => total + digito * (posicao + 1 - indice),
      0
    );
    const verificador = (soma * 10 % 11) % 10;
    if (verificador !== digitos[posicao]) return false;
  }
  return true;
}

function dataValida(valor) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;
  const [dia, mes, ano] = valor.split('/').map(Number);
  if (ano === 0) return false;

  const data = new Date(0);
  data.setHours(0, 0, 0, 0);
  data.setFullYear(ano, mes - 1, dia);
  return data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia &&
    data <= new Date();
}

const regras = {
  nascimento: valor => {
    if (!dataValida(valor)) return 'Insira uma data de nascimento válida, no formato DD/MM/AAAA, que não esteja no futuro';
    return '';
  },
  cpf: valor => cpfValido(valor) ? '' : 'Insira um CPF válido com 11 números',
  email: valor => /^[^\s@]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(valor)
    ? ''
    : 'Insira um e-mail válido',
  telefone: valor => /^(?:\(\d{2}\)|\d{2}) ?\d{4,5}-?\d{4}$/.test(valor)
    ? ''
    : 'Insira um número de telefone válido com DDD (10 ou 11 números)'
};

const campos = Object.keys(regras).map(nome => form.elements.namedItem(nome));

function validar(campo) {
  const mensagem = regras[campo.name](campo.value.trim());
  document.getElementById('erro-' + campo.id).textContent = mensagem;
  campo.setAttribute('aria-invalid', String(Boolean(mensagem)));
  return !mensagem;
}

for (const campo of campos) {
  campo.addEventListener('blur', () => {
    if (campo.value.trim() || campo.hasAttribute('aria-invalid')) validar(campo);
  });
  campo.addEventListener('input', () => {
    if (campo.getAttribute('aria-invalid') === 'true') validar(campo);
  });
}

form.addEventListener('submit', evento => {
  evento.preventDefault();
  const invalidos = campos.filter(campo => !validar(campo));
  invalidos[0]?.focus();
});

