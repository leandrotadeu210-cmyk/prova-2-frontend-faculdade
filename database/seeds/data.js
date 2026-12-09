/** Dados fixos do seed (fictícios). O usuário de teste é o primeiro. */
export const TEST_USER = { name: 'Usuário de Teste', email: 'teste@exemplo.com', password: '123456' }

export const USERS = [
    'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Ferreira', 'Eduarda Rocha', 'Felipe Araújo',
    'Gabriela Nunes', 'Henrique Costa', 'Isabela Martins', 'João Pereira', 'Larissa Gomes', 'Marcos Ribeiro',
    'Natália Barbosa', 'Otávio Cardoso', 'Paula Teixeira', 'Rafael Moreira', 'Sabrina Almeida', 'Thiago Carvalho',
    'Vanessa Dias', 'William Santos'
]

export const COURSES = [
    { name: 'Análise e Desenvolvimento de Sistemas', professor: 'Luan Tavares', workload: 2400 },
    { name: 'Ciência da Computação', professor: 'Mariana Prado', workload: 3200 },
    { name: 'Engenharia de Software', professor: 'Ricardo Alves', workload: 3600 },
    { name: 'Sistemas de Informação', professor: 'Fernanda Lopes', workload: 3000 },
    { name: 'Banco de Dados', professor: 'Carlos Henrique', workload: 80 },
    { name: 'Desenvolvimento Web', professor: 'Luan Tavares', workload: 80 },
    { name: 'Redes de Computadores', professor: 'Patrícia Melo', workload: 80 },
    { name: 'Inteligência Artificial', professor: 'Gustavo Reis', workload: 80 }
]

export const CITIES = [
    { city: 'Atibaia', state: 'SP', district: 'Centro' },
    { city: 'Bragança Paulista', state: 'SP', district: 'Jardim Europa' },
    { city: 'São Paulo', state: 'SP', district: 'Vila Mariana' },
    { city: 'Campinas', state: 'SP', district: 'Cambuí' },
    { city: 'Belo Horizonte', state: 'MG', district: 'Savassi' },
    { city: 'Curitiba', state: 'PR', district: 'Batel' }
]

export const MESSAGES = [
    'Bom dia, turma!',
    'Alguém já começou o trabalho?',
    'A prova é dia 14, não esqueçam de assinar a lista.',
    'Vou subir o docker compose agora.',
    'Valeu pela ajuda!'
]

/** Remove acentos e espaços para montar o e-mail: "Ana Souza" → "ana.souza@exemplo.com" */
export const emailOf = (name) => `${name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '.')}@exemplo.com`
