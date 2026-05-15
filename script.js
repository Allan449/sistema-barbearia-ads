// 1. TRAVA VISUAL DO CALENDÁRIO (Evita agendar no passado)
document.addEventListener("DOMContentLoaded", function() {
    const inputDataHora = document.getElementById('dataHora');
    
    const agora = new Date();
    
    // Extrai o momento atual no fuso horário do seu computador
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');
    const hora = String(agora.getHours()).padStart(2, '0');
    const minuto = String(agora.getMinutes()).padStart(2, '0');
    
    // Monta o texto limpo no padrão exigido pelo HTML (Ex: 2026-05-15T15:30)
    const dataHoraMinima = `${ano}-${mes}-${dia}T${hora}:${minuto}`;
    
    inputDataHora.min = dataHoraMinima;
});

// 2. ENVIO DOS DADOS PARA O JAVA
document.getElementById('form-agendamento').addEventListener('submit', function(evento) {
    evento.preventDefault(); 

    const servicoId = document.getElementById('servico').value;
    const dataHoraValor = document.getElementById('dataHora').value;

    const divSucesso = document.getElementById('mensagem-sucesso');
    const divErro = document.getElementById('mensagem-erro');

    divSucesso.classList.add('hidden');
    divErro.classList.add('hidden');

    const dadosAgendamento = {
        usuario_id: 1, 
        servico_id: parseInt(servicoId),
        data_hora: dataHoraValor // Envia exatamente o texto selecionado na tela
    };

    fetch('http://localhost:8080/agendamentos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosAgendamento)
    })
    .then(async resposta => {
        if (resposta.ok) {
            divSucesso.innerText = "Agendamento realizado com sucesso!";
            divSucesso.classList.remove('hidden');
            document.getElementById('form-agendamento').reset(); // Limpa a tela após sucesso
        } else {
            const erroData = await resposta.json();
            divErro.innerText = erroData.erro || "Erro ao agendar.";
            divErro.classList.remove('hidden');
        }
    })
    .catch(() => {
        divErro.innerText = "Não foi possível conectar ao servidor Java.";
        divErro.classList.remove('hidden');
    });
});
