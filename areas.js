// Matérias comuns por área de concurso. Pontos de partida: o edital sempre manda.
const MAT = {
'Língua Portuguesa': 'Compreensão e interpretação de textos; Tipologia e gêneros textuais; Ortografia e acentuação; Classes de palavras; Concordância verbal e nominal; Regência e crase; Pontuação; Coesão e coerência',
'Raciocínio Lógico': 'Proposições e conectivos; Equivalências e negações; Tabelas-verdade; Porcentagem; Regra de três; Análise combinatória; Probabilidade',
'Informática': 'Windows; Editores de texto e planilhas; Internet e navegadores; Correio eletrônico; Segurança da informação; Computação em nuvem',
'Direito Constitucional': 'Princípios fundamentais; Direitos e garantias fundamentais; Direitos sociais; Nacionalidade e direitos políticos; Organização do Estado; Administração Pública; Organização dos Poderes; Controle de constitucionalidade',
'Direito Administrativo': 'Princípios da Administração; Organização administrativa; Atos administrativos; Poderes administrativos; Agentes públicos; Licitações e contratos; Serviços públicos; Improbidade administrativa; Responsabilidade civil do Estado',
'Administração Geral e Pública': 'Funções da administração; Estruturas organizacionais; Planejamento estratégico; Gestão por processos; Gestão de projetos; Modelos de administração pública; Governança e controle',
'Gestão de Pessoas': 'Recrutamento e seleção; Motivação e liderança; Avaliação de desempenho; Treinamento e desenvolvimento; Clima e cultura organizacional',
'Administração Financeira e Orçamentária': 'Princípios orçamentários; PPA, LDO e LOA; Ciclo orçamentário; Receita pública; Despesa pública; Lei de Responsabilidade Fiscal',
'Arquivologia': 'Conceitos fundamentais; Ciclo de vida dos documentos; Protocolo; Classificação e temporalidade; Documentos digitais',
'Ética no Serviço Público': 'Ética e moral; Código de ética do servidor; Conflito de interesses; Lei de Acesso à Informação; LGPD',
'Direito Processual Civil': 'Normas fundamentais; Sujeitos do processo; Atos processuais e prazos; Tutela provisória; Procedimento comum; Recursos; Cumprimento de sentença',
'Direito Civil': 'LINDB; Pessoas naturais e jurídicas; Bens; Fatos jurídicos; Prescrição e decadência; Obrigações; Contratos; Responsabilidade civil',
'Direito Penal': 'Aplicação da lei penal; Teoria do crime; Imputabilidade; Concurso de pessoas; Crimes contra a pessoa; Crimes contra o patrimônio; Crimes contra a Administração Pública',
'Direito Processual Penal': 'Inquérito policial; Ação penal; Competência; Provas; Prisão e liberdade provisória; Procedimentos; Recursos',
'Legislação Penal Especial': 'Lei de Drogas; Crimes hediondos; Abuso de autoridade; Estatuto do Desarmamento; Lei Maria da Penha; Organizações criminosas; Tortura',
'Direitos Humanos': 'Teoria geral; Declaração Universal; Convenção Americana; Direitos humanos na Constituição; Grupos vulneráveis',
'Contabilidade Geral': 'Patrimônio e equação básica; Escrituração; Balanço patrimonial; Demonstração do resultado; Estoques; Depreciação; Análise das demonstrações',
'Direito Tributário': 'Sistema tributário nacional; Limitações ao poder de tributar; Obrigação tributária; Crédito tributário; Impostos da União, estados e municípios; Reforma tributária',
'Auditoria': 'Normas de auditoria; Planejamento; Risco e materialidade; Evidências; Amostragem; Relatório do auditor',
'Economia': 'Oferta e demanda; Elasticidade; Estruturas de mercado; Contas nacionais; Política monetária e fiscal; Inflação',
'Conhecimentos Bancários': 'Sistema Financeiro Nacional; Produtos bancários; Crédito; Mercado de capitais e câmbio; Garantias; Prevenção à lavagem de dinheiro; Pix e meios de pagamento',
'Matemática Financeira': 'Juros simples; Juros compostos; Descontos; Taxas equivalentes; Séries de pagamentos; Sistemas de amortização',
'Vendas e Negociação': 'Técnicas de vendas; Atendimento ao cliente; Código de Defesa do Consumidor; Marketing de relacionamento; Canais digitais',
'Conhecimentos Pedagógicos': 'Tendências pedagógicas; Didática e planejamento; Avaliação da aprendizagem; Currículo e BNCC; Educação inclusiva; Psicologia da educação',
'Legislação Educacional': 'Educação na Constituição; LDB; ECA; Plano Nacional de Educação; Fundeb',
'Legislação do SUS': 'Saúde na Constituição; Lei 8.080; Lei 8.142; Decreto 7.508; Política Nacional de Atenção Básica; Redes de atenção; Vigilância em saúde',
'Saúde Pública': 'Epidemiologia; Indicadores de saúde; Doenças de notificação; Promoção da saúde; Biossegurança; Segurança do paciente',
'Direito Previdenciário': 'Seguridade social; Regime Geral; Segurados e dependentes; Benefícios; Carência; Custeio; Assistência social e BPC',
'Redes e Segurança': 'Modelo OSI e TCP/IP; Protocolos; Equipamentos de rede; Criptografia; Ataques e defesas; Normas ISO 27001 e 27002',
'Engenharia de Software': 'Requisitos; Métodos ágeis; UML; Testes; Versionamento; DevOps',
'Banco de Dados': 'Modelo relacional; Normalização; SQL; Transações; Data warehouse; NoSQL',
'Programação': 'Lógica e estruturas de dados; Orientação a objetos; Python; Java; APIs REST; Front-end'
};
const bas = [['Língua Portuguesa', 3], ['Raciocínio Lógico', 2], ['Informática', 2], ['Direito Constitucional', 2], ['Direito Administrativo', 2]], nb = (...x) => bas.filter(b => !x.includes(b[0]));
const AREAS = {
'Básico, serve para quase todos': bas,
'Administrativa': [...bas, ['Administração Geral e Pública', 2], ['Administração Financeira e Orçamentária', 2], ['Gestão de Pessoas', 1], ['Arquivologia', 1], ['Ética no Serviço Público', 1]],
'Tribunais': [...bas, ['Direito Processual Civil', 2], ['Direito Civil', 2], ['Direito Penal', 1], ['Direito Processual Penal', 1], ['Administração Geral e Pública', 1]],
'Policial': [...bas, ['Direito Penal', 3], ['Direito Processual Penal', 2], ['Legislação Penal Especial', 2], ['Direitos Humanos', 1]],
'Fiscal e controle': [...bas, ['Contabilidade Geral', 3], ['Direito Tributário', 3], ['Auditoria', 2], ['Administração Financeira e Orçamentária', 2], ['Economia', 1]],
'Bancária': [...nb('Direito Constitucional', 'Direito Administrativo'), ['Conhecimentos Bancários', 3], ['Matemática Financeira', 2], ['Vendas e Negociação', 3], ['Ética no Serviço Público', 1]],
'INSS e previdência': [...bas, ['Direito Previdenciário', 4], ['Ética no Serviço Público', 1]],
'Educação': [...nb('Direito Administrativo'), ['Conhecimentos Pedagógicos', 4], ['Legislação Educacional', 2]],
'Saúde': [...nb('Direito Administrativo'), ['Legislação do SUS', 3], ['Saúde Pública', 3], ['Ética no Serviço Público', 1]],
'Tecnologia': [...nb('Informática'), ['Redes e Segurança', 2], ['Engenharia de Software', 2], ['Banco de Dados', 2], ['Programação', 3]]
};
// Trilha dos outros idiomas, por nível do quadro europeu.
const CEFR = {
A1: ['Cumprimentos e apresentações', 'Números, horas e datas', 'Família e pessoas', 'Comida e bebida', 'Casa e objetos', 'Verbos do dia a dia', 'Adjetivos comuns', 'Pronomes, artigos e palavras de ligação'],
A2: ['Compras e dinheiro', 'Viagem e transporte', 'Trabalho e escola', 'Clima e natureza', 'Corpo e saúde', 'Verbos no passado', 'Direções e cidade', 'Lazer e hobbies'],
B1: ['Emoções e personalidade', 'Tecnologia e internet', 'Notícias e mídia', 'Expressar opinião', 'Expressões idiomáticas comuns', 'Conectivos de texto', 'Verbos frasais ou compostos', 'Meio ambiente'],
B2: ['Negócios e entrevistas', 'Arte e cultura', 'Política e sociedade', 'Ciência', 'Argumentação', 'Colocações frequentes', 'Linguagem formal e informal', 'Economia'],
C1: ['Vocabulário acadêmico', 'Nuances entre sinônimos', 'Expressões idiomáticas avançadas', 'Direito e administração', 'Literatura e crítica', 'Conectivos sofisticados'],
C2: ['Provérbios e referências culturais', 'Gírias e registros', 'Termos raros da escrita', 'Retórica e persuasão', 'Humor e ironia', 'Vocabulário técnico']
};
