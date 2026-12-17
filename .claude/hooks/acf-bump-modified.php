<?php

$raw = stream_get_contents(STDIN);
$in  = json_decode($raw, true);
if (!is_array($in)) {
    exit(0);
}

$file = $in['tool_input']['file_path'] ?? '';
if ($file === '' || !preg_match('#/acf-json/[^/]+\.json$#', $file) || !is_file($file)) {
    exit(0);
}

$content = file_get_contents($file);
$updated = preg_replace('/("modified"\s*:\s*)\d+/', '${1}' . time(), $content, 1, $count);

if ($count && $updated !== null && $updated !== $content) {
    file_put_contents($file, $updated);
    echo json_encode([
        'systemMessage' => 'ACF: "modified" bumpé dans ' . basename($file) . ' — sync dispo en admin.',
    ]);
}

exit(0);
