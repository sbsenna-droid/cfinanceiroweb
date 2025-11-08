<?php
require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$usuarioId = $_GET['usuarioId'] ?? $_POST['usuarioId'] ?? null;

$input = json_decode(file_get_contents('php://input'), true);
if ($input && isset($input['usuarioId'])) {
    $usuarioId = $input['usuarioId'];
}

if (!$usuarioId) {
    respondJSON(['erro' => 'usuarioId obrigatório'], 400);
}

if ($method === 'GET' && $action === 'listar') {
    listarCategorias($db, $usuarioId);
} elseif ($method === 'POST' && $action === 'criar') {
    criarCategoria($db, $usuarioId, $input);
} elseif ($method === 'PUT' && $action === 'atualizar') {
    atualizarCategoria($db, $usuarioId, $input);
} elseif ($method === 'DELETE' && $action === 'deletar') {
    deletarCategoria($db, $usuarioId, $_GET['id'] ?? null);
} else {
    respondJSON(['erro' => 'Ação não encontrada'], 400);
}

function listarCategorias($db, $usuarioId) {
    try {
        $stmt = $db->prepare('SELECT * FROM categorias WHERE usuarioId = ?');
        $stmt->execute([$usuarioId]);
        $categorias = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Converter subcategorias de JSON para array
        foreach ($categorias as &$cat) {
            $cat['subcategorias'] = json_decode($cat['subcategorias'], true) ?? [];
        }

        respondJSON(['sucesso' => true, 'categorias' => $categorias], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function criarCategoria($db, $usuarioId, $input) {
    if (!isset($input['nome'], $input['subcategorias'])) {
        respondJSON(['erro' => 'Nome e subcategorias obrigatórios'], 400);
    }

    $nome = trim($input['nome']);
    $subcategorias = is_array($input['subcategorias']) 
        ? json_encode($input['subcategorias']) 
        : $input['subcategorias'];

    if (strlen($nome) < 2) {
        respondJSON(['erro' => 'Nome muito curto'], 400);
    }

    try {
        $stmt = $db->prepare('INSERT INTO categorias (usuarioId, nome, subcategorias) VALUES (?, ?, ?)');
        $stmt->execute([$usuarioId, $nome, $subcategorias]);

        $categoriaId = $db->lastInsertId();

        $categoria = [
            'id' => $categoriaId,
            'usuarioId' => $usuarioId,
            'nome' => $nome,
            'subcategorias' => json_decode($subcategorias, true)
        ];

        respondJSON(['sucesso' => true, 'categoria' => $categoria, 'mensagem' => 'Categoria criada com sucesso'], 201);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function atualizarCategoria($db, $usuarioId, $input) {
    if (!isset($input['id'], $input['nome'], $input['subcategorias'])) {
        respondJSON(['erro' => 'ID, nome e subcategorias obrigatórios'], 400);
    }

    $id = $input['id'];
    $nome = trim($input['nome']);
    $subcategorias = is_array($input['subcategorias']) 
        ? json_encode($input['subcategorias']) 
        : $input['subcategorias'];

    try {
        // Verificar se pertence ao usuário
        $stmt = $db->prepare('SELECT id FROM categorias WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$id, $usuarioId]);
        if (!$stmt->fetch()) {
            respondJSON(['erro' => 'Categoria não encontrada'], 404);
        }

        $stmt = $db->prepare('UPDATE categorias SET nome = ?, subcategorias = ? WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$nome, $subcategorias, $id, $usuarioId]);

        respondJSON(['sucesso' => true, 'mensagem' => 'Categoria atualizada com sucesso'], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function deletarCategoria($db, $usuarioId, $categoriaId) {
    if (!$categoriaId) {
        respondJSON(['erro' => 'ID da categoria obrigatório'], 400);
    }

    try {
        // Verificar se pertence ao usuário
        $stmt = $db->prepare('SELECT id FROM categorias WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$categoriaId, $usuarioId]);
        if (!$stmt->fetch()) {
            respondJSON(['erro' => 'Categoria não encontrada'], 404);
        }

        $stmt = $db->prepare('DELETE FROM categorias WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$categoriaId, $usuarioId]);

        respondJSON(['sucesso' => true, 'mensagem' => 'Categoria deletada com sucesso'], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}
?>