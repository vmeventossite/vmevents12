#!/usr/bin/env python3
"""
Script para fazer upload dos arquivos para GitHub quando o Git está bloqueado
"""
import os
import requests
import base64
import json
from datetime import datetime

# Lista de arquivos importantes para upload
IMPORTANT_FILES = [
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
    '.gitignore'
]

# Pastas importantes
IMPORTANT_FOLDERS = [
    'client/src',
    'server',
    'shared',
    'attached_assets'
]

def create_tree_structure():
    """Cria uma estrutura dos arquivos principais do projeto"""
    structure = {}
    
    # Adiciona arquivos individuais
    for file in IMPORTANT_FILES:
        if os.path.exists(file):
            with open(file, 'r', encoding='utf-8') as f:
                try:
                    content = f.read()
                    structure[file] = content
                    print(f"✓ Adicionado: {file}")
                except:
                    print(f"✗ Erro ao ler: {file}")
    
    # Adiciona pastas
    for folder in IMPORTANT_FOLDERS:
        if os.path.exists(folder):
            for root, dirs, files in os.walk(folder):
                for file in files:
                    if file.endswith(('.js', '.ts', '.tsx', '.json', '.css', '.md', '.png', '.jpg')):
                        file_path = os.path.join(root, file).replace('\\', '/')
                        try:
                            if file.endswith(('.png', '.jpg')):
                                # Arquivos binários
                                with open(file_path, 'rb') as f:
                                    content = base64.b64encode(f.read()).decode('utf-8')
                                    structure[file_path] = f"BINARY:{content}"
                            else:
                                # Arquivos de texto
                                with open(file_path, 'r', encoding='utf-8') as f:
                                    content = f.read()
                                    structure[file_path] = content
                            print(f"✓ Adicionado: {file_path}")
                        except:
                            print(f"✗ Erro ao ler: {file_path}")
    
    return structure

def save_project_backup():
    """Salva um backup local do projeto em formato JSON"""
    print("📦 Criando backup local do projeto...")
    structure = create_tree_structure()
    
    backup_data = {
        'timestamp': datetime.now().isoformat(),
        'project_name': 'vmeventos-bebidas',
        'description': 'Sistema de pedidos de bebidas - React + Supabase',
        'files': structure
    }
    
    with open('project-backup.json', 'w', encoding='utf-8') as f:
        json.dump(backup_data, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Backup criado: project-backup.json ({len(structure)} arquivos)")
    return backup_data

def print_manual_instructions():
    """Imprime instruções manuais para upload"""
    print("\n" + "="*60)
    print("🚀 INSTRUÇÕES PARA UPLOAD MANUAL NO GITHUB")
    print("="*60)
    print("\n1. O backup foi criado em 'project-backup.json'")
    print("2. Baixe este arquivo do Replit")
    print("3. Acesse: https://github.com/vmeventossite/vmeventos11")
    print("4. Clique em 'Add file' → 'Upload files'")
    print("5. Arraste todos os arquivos do projeto")
    print("6. Commit message: '✅ Sistema completo - Pronto para Vercel'")
    print("7. Clique em 'Commit changes'")
    print("\nAlternativamente:")
    print("- Crie um novo repositório vmeventos-bebidas")
    print("- Use o backup JSON para recriar a estrutura")
    print("\n" + "="*60)

if __name__ == "__main__":
    print("🔧 Iniciando processo de backup e upload...")
    
    try:
        backup = save_project_backup()
        print_manual_instructions()
        
        print(f"\n📊 Estatísticas:")
        print(f"- Total de arquivos: {len(backup['files'])}")
        print(f"- Timestamp: {backup['timestamp']}")
        print(f"- Tamanho do backup: {os.path.getsize('project-backup.json'):,} bytes")
        
    except Exception as e:
        print(f"❌ Erro: {e}")
        print("Verifique as permissões e tente novamente.")