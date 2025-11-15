document.addEventListener('DOMContentLoaded', () => {
  // Utilitário seguro para carregar JSON do localStorage
  function carregarJSON(chave) {
    try {
      const dados = localStorage.getItem(chave);
      return dados ? JSON.parse(dados) : [];
    } catch {
      return [];
    }
  }

  // Tarefas por dia
  const dias = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];

  function salvarTarefas(dia, tarefas) {
    localStorage.setItem(`tarefas-${dia}`, JSON.stringify(tarefas));
  }

  function criarElementoTarefa(texto, ul, tarefas, dia) {
    const li = document.createElement('li');
    li.innerHTML = `<span>${texto}</span><button>x</button>`;
    li.addEventListener('click', () => {
      li.classList.toggle('done');
    });
    li.querySelector('button').addEventListener('click', (e) => {
      e.stopPropagation();
      tarefas.splice(tarefas.indexOf(texto), 1);
      salvarTarefas(dia, tarefas);
      li.remove();
    });
    ul.appendChild(li);
  }

  dias.forEach(dia => {
    const container = document.getElementById(dia);
    container.innerHTML = `
      <h2>${dia.charAt(0).toUpperCase() + dia.slice(1)}</h2>
      <div class="task-input">
        <input type="text" placeholder="Nova tarefa..." />
        <button class="add-btn">Adicionar</button>
      </div>
      <ul></ul>
      <div class="reset-container">
        <button class="reset-btn">Limpar</button>
      </div>
    `;

    const input = container.querySelector('input');
    const addButton = container.querySelector('.add-btn');
    const ul = container.querySelector('ul');
    const resetButton = container.querySelector('.reset-btn');

    let tarefas = carregarJSON(`tarefas-${dia}`);
    tarefas.forEach(tarefa => criarElementoTarefa(tarefa, ul, tarefas, dia));

    addButton.addEventListener('click', () => {
      const texto = input.value.trim();
      if (texto) {
        tarefas.push(texto);
        salvarTarefas(dia, tarefas);
        criarElementoTarefa(texto, ul, tarefas, dia);
        input.value = '';
      }
    });

    resetButton.addEventListener('click', () => {
      if (confirm(`Tem certeza que deseja limpar as tarefas de ${dia}?`)) {
        tarefas = [];
        salvarTarefas(dia, tarefas);
        ul.innerHTML = '';
      }
    });
  });

  // Ideias dinâmicas
  const ideiasInput = document.getElementById('nova-ideia');
  const ideiasBtn = document.getElementById('add-ideia');
  const ideiasLista = document.getElementById('lista-ideias');
  let ideias = carregarJSON('ideias');

  function renderIdeias() {
    ideiasLista.innerHTML = '';
    ideias.forEach((texto, index) => {
      const li = document.createElement('li');
      li.innerHTML = `${texto} <button>x</button>`;
      li.querySelector('button').addEventListener('click', () => {
        ideias.splice(index, 1);
        localStorage.setItem('ideias', JSON.stringify(ideias));
        renderIdeias();
      });
      ideiasLista.appendChild(li);
    });
  }

  ideiasBtn.addEventListener('click', () => {
    const texto = ideiasInput.value.trim();
    if (texto) {
      ideias.push(texto);
      localStorage.setItem('ideias', JSON.stringify(ideias));
      ideiasInput.value = '';
      renderIdeias();
    }
  });

  renderIdeias();

  // Checklist dinâmico
  const checklistInput = document.getElementById('novo-item');
  const checklistBtn = document.getElementById('add-item');
  const checklistLista = document.getElementById('lista-checklist');
  let checklist = carregarJSON('checklist');

  function renderChecklist() {
    checklistLista.innerHTML = '';
    checklist.forEach((item, index) => {
      const li = document.createElement('li');
      li.innerHTML = `<input type="checkbox" ${item.feito ? 'checked' : ''}> ${item.texto} <button>x</button>`;
      const checkbox = li.querySelector('input');
      checkbox.addEventListener('change', () => {
        checklist[index].feito = checkbox.checked;
        localStorage.setItem('checklist', JSON.stringify(checklist));
      });
      li.querySelector('button').addEventListener('click', () => {
        checklist.splice(index, 1);
        localStorage.setItem('checklist', JSON.stringify(checklist));
        renderChecklist();
      });
      checklistLista.appendChild(li);
    });
  }

  checklistBtn.addEventListener('click', () => {
    const texto = checklistInput.value.trim();
    if (texto) {
      checklist.push({ texto, feito: false });
      localStorage.setItem('checklist', JSON.stringify(checklist));
      checklistInput.value = '';
      renderChecklist();
    }
  });

  renderChecklist();

  // Notas com histórico
  const notaInput = document.getElementById('nova-nota');
  const notaBtn = document.getElementById('add-nota');
  const notaLista = document.getElementById('lista-notas');
  let notas = carregarJSON('notas');

  function renderNotas() {
    notaLista.innerHTML = '';
    notas.forEach((nota, index) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${nota.data}</strong>: ${nota.texto} <button>x</button>`;
      li.querySelector('button').addEventListener('click', () => {
        notas.splice(index, 1);
        localStorage.setItem('notas', JSON.stringify(notas));
        renderNotas();
      });
      notaLista.appendChild(li);
    });
  }

  notaBtn.addEventListener('click', () => {
    const texto = notaInput.value.trim();
    if (texto) {
      const data = new Date().toLocaleString();
      notas.unshift({ texto, data });
      localStorage.setItem('notas', JSON.stringify(notas));
      notaInput.value = '';
      renderNotas();
    }
  });

  renderNotas();

  // Hábitos dinâmicos
  const habitoInput = document.getElementById('novo-habito');
  const habitoBtn = document.getElementById('add-habito');
  const tabelaHabitos = document.querySelector('#tabela-habitos tbody');
  let habitos = carregarJSON('habitos');

  function renderHabitos() {
    tabelaHabitos.innerHTML = '';
    habitos.forEach((habito, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${habito.nome}</td>` +
        Array(7).fill(0).map((_, dia) => {
          const checked = habito.dias[dia] ? 'checked' : '';
          return `<td><input type="checkbox" data-dia="${dia}" ${checked}></td>`;
        }).join('') +
        `<td><button>x</button></td>`;

      tr.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.addEventListener('change', () => {
          const dia = parseInt(input.dataset.dia);
          habitos[index].dias[dia] = input.checked;
          localStorage.setItem('habitos', JSON.stringify(habitos));
        });
      });

      tr.querySelector('button').addEventListener('click', () => {
        habitos.splice(index, 1);
        localStorage.setItem('habitos', JSON.stringify(habitos));
        renderHabitos();
      });

      tabelaHabitos.appendChild(tr);
    });
  }

  habitoBtn.addEventListener('click', () => {
    const nome = habitoInput.value.trim();
    if (nome) {
      habitos.push({ nome, dias: Array(7).fill(false) });
      localStorage.setItem('habitos', JSON.stringify(habitos));
      habitoInput.value = '';
      renderHabitos();
    }
  });

  renderHabitos();

  // Modo Foco (Pomodoro)
  let tempoRestante = 25 * 60;
  let intervalo = null;

  const tempoEl = document.getElementById('tempo');
  const iniciarBtn = document.getElementById('iniciar');
  const pararBtn = document.getElementById('parar');

  function atualizarTempo() {
    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;
    tempoEl.textContent = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
  }

  function iniciarPomodoro() {
    if (intervalo) return;
    intervalo = setInterval(() => {
      tempoRestante--;
      atualizarTempo();
      if (tempoRestante <= 0) {
        clearInterval(intervalo);
        intervalo = null;
        alert('Tempo encerrado! Faça uma pausa.');
        tempoRestante = 25 * 60;
        atualizarTempo();
      }
    }, 1000);
  }

  function pararPomodoro() {
    clearInterval(intervalo);
    intervalo = null;
    tempoRestante = 25 * 60;
    atualizarTempo();
  }

  iniciarBtn.addEventListener('click', iniciarPomodoro);
  pararBtn.addEventListener('click', pararPomodoro);

  atualizarTempo();
  // Gráfico de progresso semanal
function gerarGraficoProgresso() {
  const ctx = document.getElementById('graficoTarefas').getContext('2d');
  const diasSemana = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const tarefasConcluidas = dias.map(dia => {
    const tarefas = carregarJSON(`tarefas-${dia}`);
    return tarefas.filter(t => typeof t === 'string').length;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: diasSemana,
      datasets: [{
        label: 'Tarefas adicionadas',
        data: tarefasConcluidas,
        backgroundColor: '#D0EFFF',
        borderColor: '#4a148c',
        borderWidth: 1
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

gerarGraficoProgresso();
// Exportar para PDF
// Exportar para PDF
document.getElementById('exportar-pdf').addEventListener('click', () => {

  const elemento = document.body; 

  const opcoes = {
    margin: 0,
    filename: 'planner-semanal.pdf',
    image: { type: 'jpeg', quality: 1 },
    html2canvas: {
      scale: 2,             // melhora a resolução
      useCORS: true
    },
    jsPDF: {
      unit: 'pt',
      format: 'a4',
      orientation: 'portrait'
    }
  };

  html2pdf().set(opcoes).from(elemento).save();
});

});