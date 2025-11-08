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
    listarMovimentos($db, $usuarioId);
} elseif ($method === 'POST' && $action === 'criar') {
    criarMovimento($db, $usuarioId, $input);
} elseif ($method === 'DELETE' && $action === 'deletar') {
    deletarMovimento($db, $usuarioId, $_GET['id'] ?? null);
} else {
    respondJSON(['erro' => 'Ação não encontrada'], 400);
}

function listarMovimentos($db, $usuarioId) {
    try {
        $stmt = $db->prepare('SELECT * FROM movimentos WHERE usuarioId = ? ORDER BY data DESC');
        $stmt->execute([$usuarioId]);
        $movimentos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        respondJSON(['sucesso' => true, 'movimentos' => $movimentos], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function criarMovimento($db, $usuarioId, $input) {
    if (!isset($input['tipo'], $input['categoria'], $input['subcategoria'], $input['valor'], $input['data'])) {
        respondJSON(['erro' => 'Dados incompletos'], 400);
    }

    $tipo = $input['tipo'];
    $categoria = $input['categoria'];
    $subcategoria = $input['subcategoria'];
    $valor = floatval($input['valor']);
    $data = $input['data'];
    $descricao = $input['descricao'] ?? '';

    if ($valor <= 0) {
        respondJSON(['erro' => 'Valor deve ser maior que zero'], 400);
    }

    try {
        $stmt = $db->prepare('INSERT INTO movimentos (usuarioId, tipo, categoria, subcategoria, valor, data, descricao) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([$usuarioId, $tipo, $categoria, $subcategoria, $valor, $data, $descricao]);

        $movimentoId = $db->lastInsertId();

        $movimento = [
            'id' => $movimentoId,
            'usuarioId' => $usuarioId,
            'tipo' => $tipo,
            'categoria' => $categoria,
            'subcategoria' => $subcategoria,
            'valor' => $valor,
            'data' => $data,
            'descricao' => $descricao
        ];

        respondJSON(['sucesso' => true, 'movimento' => $movimento, 'mensagem' => 'Movimento criado com sucesso'], 201);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}

function deletarMovimento($db, $usuarioId, $movimentoId) {
    if (!$movimentoId) {
        respondJSON(['erro' => 'ID do movimento obrigatório'], 400);
    }

    try {
        // Verificar se o movimento pertence ao usuário
        $stmt = $db->prepare('SELECT id FROM movimentos WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$movimentoId, $usuarioId]);
        if (!$stmt->fetch()) {
            respondJSON(['erro' => 'Movimento não encontrado'], 404);
        }

        $stmt = $db->prepare('DELETE FROM movimentos WHERE id = ? AND usuarioId = ?');
        $stmt->execute([$movimentoId, $usuarioId]);

        respondJSON(['sucesso' => true, 'mensagem' => 'Movimento deletado com sucesso'], 200);
    } catch (Exception $e) {
        respondJSON(['erro' => $e->getMessage()], 500);
    }
}
?>