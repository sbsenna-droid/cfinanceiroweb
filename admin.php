<?php
header('Content-Type: text/html; charset=UTF-8');

$dbPath = '/home/cfinanceiro/database/cfinanceiro.db';
$db = new PDO('sqlite:' . $dbPath);
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$action = $_GET['action'] ?? '';
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($action === 'delete_user') {
        $email = $_POST['email'] ?? '';
        if ($email) {
            $stmt = $db->prepare('SELECT id FROM usuarios WHERE email = ?');
            $stmt->execute([$email]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                $stmt = $db->prepare('DELETE FROM usuarios WHERE email = ?');
                $stmt->execute([$email]);
                $message = "✅ Usuário $email deletado com sucesso!";
            } else {
                $message = "❌ Usuário não encontrado.";
            }
        }
    } elseif ($action === 'delete_all') {
        $db->exec('DELETE FROM movimentos');
        $db->exec('DELETE FROM categorias');
        $db->exec('DELETE FROM usuarios');
        $message = "✅ Todos os dados foram apagados!";
    }
}

$usuarios = $db->query('SELECT id, nome, email, plano, dataCriacao, moeda FROM usuarios ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin - CFinanceiro</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #667eea; margin-bottom: 30px; }
        .message { padding: 15px; margin-bottom: 20px; border-radius: 5px; background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #667eea; color: white; }
        tr:hover { background: #f5f5f5; }
        .actions { margin-bottom: 30px; display: flex; gap: 10px; flex-wrap: wrap; }
        input[type="email"] { padding: 10px; border: 2px solid #ddd; border-radius: 5px; flex: 1; min-width: 250px; }
        button { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; transition: all 0.3s; }
        .btn-delete { background: #dc3545; color: white; }
        .btn-delete:hover { background: #c82333; }
        .btn-danger { background: #ff4444; color: white; }
        .btn-danger:hover { background: #cc0000; }
        .warning { background: #fff3cd; color: #856404; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔧 Admin - CFinanceiro Database</h1>
        
        <?php if ($message): ?>
            <div class="message"><?= $message ?></div>
        <?php endif; ?>
        
        <h2>👥 Usuários Cadastrados (<?= count($usuarios) ?>)</h2>
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Plano</th>
                    <th>Moeda</th>
                    <th>Data</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($usuarios as $user): ?>
                <tr>
                    <td><?= $user['id'] ?></td>
                    <td><?= htmlspecialchars($user['nome']) ?></td>
                    <td><?= htmlspecialchars($user['email']) ?></td>
                    <td><?= $user['plano'] ?></td>
                    <td><?= $user['moeda'] ?></td>
                    <td><?= $user['dataCriacao'] ?></td>
                </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
        
        <h2>🗑️ Deletar Usuário</h2>
        <form method="POST" action="?action=delete_user" class="actions">
            <input type="email" name="email" placeholder="Email do usuário" required>
            <button type="submit" class="btn-delete">Deletar Usuário</button>
        </form>
        
        <div class="warning">⚠️ <strong>ATENÇÃO:</strong> A ação abaixo apagará TODOS os dados do banco de dados!</div>
        <form method="POST" action="?action=delete_all" onsubmit="return confirm('Tem certeza que deseja apagar TODOS os dados? Esta ação não pode ser desfeita!');">
            <button type="submit" class="btn-danger">🗑️ APAGAR TUDO</button>
        </form>
    </div>
</body>
</html>