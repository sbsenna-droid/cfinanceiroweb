<?php
require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'POST' && $action === 'cadastro') {
    cadastroUsuario($db, $input);
} elseif ($method === 'POST' && $action === 'login') {
    loginUsuario($db, $input);
} elseif ($method === 'GET' && $action === 'usuario') {
    obterUsuario($db, $_GET['id'] ?? null);
} else {
    respondJSON(['erro' => 'Ação não encontrada'], 400);
}

function cadastroUsuario($db, $input) {
    if (!isset($input['nome'], $input['email'], $input['senha'], $input['plano'])) {
        respondJSON(['erro' => 'Dados incompletos'], 400);
    }

    $nome = trim($input['nome']);
    $email = trim($input['email']);
    $senha = $input['senha'];
    $plano = $input['plano'];
    $moeda = $input['moeda'] ?? 'BRL';

    if (strlen($nome) < 3) {
        respondJSON(['erro' => 'Nome muito curto'], 400);
    }

    if (strlen($senha) < 4) {
        respondJSON(['erro' => 'Senha muito curta'], 400);
    }

    try {
        $stmt = $db->prepare('SELECT id FROM usuarios WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            respondJSON(['erro' => 'Email já cadastrado'], 400);
        }

        $senhaHash = password_hash($senha, PASSWORD_DEFAULT);
        $dataCriacao = date('Y-m-d H:i:s');

        $stmt = $db->prepare('INSERT INTO usuarios (nome, email, senha, plano, dataCriacao, moeda) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([$nome, $email, $senhaHash, $plano, $dataCriacao, $moeda]);

        $usuarioId = $db->lastInsertId();

        // Criar categorias padrão
        $categoriasDefault = [
            ['Casa', json_encode(['Luz', 'Água', 'Internet', 'Aluguel'])],
            ['Salário', json_encode(['Principal'])],
        ];

        $stmtCat = $db->prepare('INSERT INTO categorias (usuarioId, nome, subcategorias) VALUES (?, ?, ?)');
        foreach ($categoriasDefault as $cat) {
            $stmtCat->execute([$usuarioId, $cat[0], $cat[1]]);
        }

        $usuario = [
            'id' => $usuarioId,
            'nome' => $nome,
            'email' => $email,
            'plano' => $plano,
            'dataCriacao' => $dataCriacao,
            'moeda' => $moeda
        ];

        respondJSON(['sucesso' => true, 'usuario' => $usuario, 'mensagem' => 'Cadastro realizado com sucesso']);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function loginUsuario($db, $input) {
    if (!isset($input['email'], $input['senha'])) {
        respondJSON(['erro' => 'Email e senha obrigatórios'], 400);
    }

    $email = trim($input['email']);
    $senha = $input['senha'];

    try {
        $stmt = $db->prepare('SELECT * FROM usuarios WHERE email = ?');
        $stmt->execute([$email]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario || !password_verify($senha, $usuario['senha'])) {
            respondJSON(['erro' => 'Email ou senha incorretos'], 401);
        }

        unset($usuario['senha']);
        respondJSON(['sucesso' => true, 'usuario' => $usuario], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function obterUsuario($db, $id) {
    if (!$id) {
        respondJSON(['erro' => 'ID do usuário obrigatório'], 400);
    }

    try {
        $stmt = $db->prepare('SELECT id, nome, email, plano, dataCriacao, moeda FROM usuarios WHERE id = ?');
        $stmt->execute([$id]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario) {
            respondJSON(['erro' => 'Usuário não encontrado'], 404);
        }

        respondJSON(['sucesso' => true, 'usuario' => $usuario], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}
?>