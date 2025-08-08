const fs = require('fs');
const path = require('path');

console.log('🔧 Criando backup completo do projeto...\n');

// Lista de arquivos importantes
const importantFiles = [
    'package.json',
    'package-lock.json', 
    'vercel.json',
    'README.md',
    'VERCEL_DEPLOYMENT_MANUAL.md',
    'tsconfig.json',
    'tailwind.config.ts',
    'vite.config.ts',
    'postcss.config.js',
    'components.json',
    '.gitignore',
    'replit.md'
];

// Pastas importantes
const importantFolders = [
    'client/src',
    'server', 
    'shared'
];

function getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            // Pular node_modules, .git, dist
            if (!['node_modules', '.git', 'dist', '.cache'].includes(file)) {
                getAllFiles(filePath, fileList);
            }
        } else {
            // Incluir apenas arquivos relevantes
            if (file.match(/\.(js|ts|tsx|json|css|md|html)$/)) {
                fileList.push(filePath);
            }
        }
    });
    
    return fileList;
}

function createProjectStructure() {
    const structure = {};
    let fileCount = 0;
    
    // Adicionar arquivos individuais importantes
    importantFiles.forEach(file => {
        if (fs.existsSync(file)) {
            try {
                const content = fs.readFileSync(file, 'utf8');
                structure[file] = content;
                console.log(`✓ ${file}`);
                fileCount++;
            } catch (err) {
                console.log(`✗ Erro ao ler ${file}: ${err.message}`);
            }
        }
    });
    
    // Adicionar pastas importantes
    importantFolders.forEach(folder => {
        if (fs.existsSync(folder)) {
            const files = getAllFiles(folder);
            files.forEach(filePath => {
                try {
                    const content = fs.readFileSync(filePath, 'utf8');
                    // Normalizar path para usar /
                    const normalizedPath = filePath.replace(/\\/g, '/');
                    structure[normalizedPath] = content;
                    console.log(`✓ ${normalizedPath}`);
                    fileCount++;
                } catch (err) {
                    console.log(`✗ Erro ao ler ${filePath}: ${err.message}`);
                }
            });
        }
    });
    
    return { structure, fileCount };
}

// Criar backup
const { structure, fileCount } = createProjectStructure();

const backupData = {
    timestamp: new Date().toISOString(),
    projectName: 'vmeventos-bebidas',
    description: 'Sistema de pedidos de bebidas - React + Supabase - PRONTO PARA VERCEL',
    totalFiles: fileCount,
    files: structure
};

// Salvar backup
fs.writeFileSync('PROJECT-BACKUP.json', JSON.stringify(backupData, null, 2));

console.log(`\n✅ Backup criado com sucesso!`);
console.log(`📊 Total de arquivos: ${fileCount}`);
console.log(`📁 Arquivo: PROJECT-BACKUP.json`);
console.log(`📏 Tamanho: ${fs.statSync('PROJECT-BACKUP.json').size} bytes`);

console.log(`\n${'='.repeat(60)}`);
console.log('🚀 INSTRUÇÕES PARA UPLOAD NO GITHUB');
console.log(`${'='.repeat(60)}`);
console.log('\n1. Baixe o arquivo PROJECT-BACKUP.json do Replit');
console.log('2. Acesse: https://github.com/vmeventossite/vmeventos11');
console.log('3. Clique "Add file" → "Create new file"');
console.log('4. Nome: RESTORE-PROJECT.md');
console.log('5. Cole as instruções do backup');
console.log('6. Ou crie novo repositório: vmeventos-bebidas');
console.log('\nAlternativamente:');
console.log('7. Use a interface do GitHub para upload manual dos arquivos');
console.log('8. Arraste as pastas: client/, server/, shared/');
console.log('9. Upload arquivos individuais importantes');

console.log(`\n${'='.repeat(60)}`);
console.log('📋 ARQUIVOS PRINCIPAIS PARA UPLOAD MANUAL:');
console.log(`${'='.repeat(60)}`);

importantFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`- ${file}`);
    }
});

console.log('\n📁 PASTAS PRINCIPAIS:');
importantFolders.forEach(folder => {
    if (fs.existsSync(folder)) {
        console.log(`- ${folder}/`);
    }
});

console.log('\n✨ Seu projeto está 100% pronto para Vercel!');