
const muralContainer = document.getElementById('mural-container');
const ordenarBtn = document.getElementById('ordenar-btn');
const formRecado = document.getElementById('form-recado');
const API_URL = 'https://api-mural.onrender.com/recados';

let recados = [];
let ordenadoPorAutor = false;


document.body.style.cursor = "url('https://web.archive.org/web/20091026191017/http://www.geocities.com/EnchantedForest/Cottage/1964/cursor2.gif'), auto";


async function carregarRecados() {
    try {
        
        muralContainer.innerHTML = `
            <div style="text-align: center;">
                <img src="https://web.archive.org/web/20090829054051im_/http://geocities.com/SoHo/7373/loading.gif" alt="Carregando...">
                <p style="color: #ff00ff; font-weight: bold;">Carregando recados...</p>
            </div>
        `;
        
        const resposta = await fetch(API_URL);
        
        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }
        
        const dados = await resposta.json();
        recados = dados;
        exibirRecados(recados);
        
       
        const welcomeMsg = document.createElement('div');
        welcomeMsg.innerHTML = `
            <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                        background: #ffff00; border: 3px dashed #ff00ff; padding: 20px; z-index: 1000;">
                <p style="color: #ff0066; font-weight: bold; font-size: 24px; text-align: center;">
                    ✨ Bem-vindo ao Mural! ✨
                </p>
                <button onclick="this.parentElement.remove()" 
                        style="background: #ff00ff; color: white; border: none; padding: 5px 10px; margin-top: 10px;">
                    Fechar
                </button>
            </div>
        `;
        document.body.appendChild(welcomeMsg);
        
    } catch (erro) {
        console.error('Erro ao carregar recados:', erro);
        muralContainer.innerHTML = `
            <div style="background: #ffcccc; border: 2px solid #ff0000; padding: 15px; text-align: center;">
                <p style="color: #ff0000; font-weight: bold;">
                    <img src="https://web.archive.org/web/20090829054051im_/http://geocities.com/SoHo/7373/alert.gif" alt="Erro">
                    Não foi possível carregar os recados. Tente novamente mais tarde.
                </p>
                <p class="blink" style="color: #ff0000;">ERRO! ERRO! ERRO!</p>
            </div>
        `;
    }
}


function exibirRecados(listaRecados) {
    muralContainer.innerHTML = '';
    
    listaRecados.forEach(recado => {
        const recadoElemento = document.createElement('div');
        recadoElemento.className = 'recado';
        
        
        const data = new Date(recado.data_criacao);
        const dataFormatada = data.toLocaleDateString('pt-BR');
        const horaFormatada = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        recadoElemento.innerHTML = `
            <div class="recado-autor">${recado.autor}</div>
            <div class="recado-mensagem">${recado.mensagem}</div>
            <div class="recado-data">${dataFormatada}, ${horaFormatada}</div>
        `;
        
        muralContainer.appendChild(recadoElemento);
    });
}


function ordenarRecados() {
    const recadosOrdenados = [...recados].sort((a, b) => {
        return a.autor.localeCompare(b.autor);
    });
    
    if (ordenadoPorAutor) {
        
        exibirRecados(recados);
        ordenarBtn.textContent = '🔀 Ordenar por Autor';
    } else {
        
        exibirRecados(recadosOrdenados);
        ordenarBtn.textContent = '↩️ Voltar à Ordem Original';
    }
    
    ordenadoPorAutor = !ordenadoPorAutor;
}


async function adicionarRecado(event) {
    event.preventDefault();
    
    const autor = document.getElementById('autor').value;
    const mensagem = document.getElementById('mensagem').value;
    
    try {
        const resposta = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                autor: autor,
                mensagem: mensagem
            })
        });
        
        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }
        
        const novoRecado = await resposta.json();
        
        
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.textContent = 'Recado adicionado com sucesso!';
        document.body.appendChild(successMsg);
        
        
        setTimeout(() => {
            successMsg.remove();
        }, 3000);
        
        
        recados.push(novoRecado);
        if (ordenadoPorAutor) {
            ordenarRecados(); 
        } else {
            exibirRecados(recados);
        }
        
        
        formRecado.reset();
        
    } catch (erro) {
        console.error('Erro ao adicionar recado:', erro);
        alert('Erro ao adicionar recado. Tente novamente.');
    }
}


ordenarBtn.addEventListener('click', ordenarRecados);
formRecado.addEventListener('submit', adicionarRecado);


document.addEventListener('DOMContentLoaded', carregarRecados);