<?
  error_reporting(E_ALL);
  ini_set('display_errors', 1);

  echo "🚀 НАЧАЛО ИМПОРТА\n";

  $sqlFile = __DIR__ . '/import.sql';

  if (!file_exists($sqlFile)) {
    die("❌ ФАЙЛ import.sql НЕ НАЙДЕН\n");
  }

  echo "✅ ФАЙЛ НАЙДЕН, РАЗМЕР: " . filesize($sqlFile) . "\n";

  require_once __DIR__ . '/wp-config.php';

  $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);

  if ($conn->connect_error) {
    die("❌ ОШИБКА ПОДКЛЮЧЕНИЯ: " . $conn->connect_error . "\n");
  }

  $conn->set_charset('utf8mb4');

  $sql = file_get_contents($sqlFile);

  if (!$sql) {
    die("❌ ПУСТОЙ SQL ФАЙЛ\n");
  }

  echo "⬇️  СТАРТ ИМПОРТА\n";

  if ($conn->multi_query($sql)) {

    $count = 0;

    do {
      if ($result = $conn->store_result()) {
        $result->free();
      }
      $count++;
    } while ($conn->next_result());

    echo "✅ ИМПОРТ ЗАВЕРШЕН, ЗАПРОСОВ: $count\n";

  } else {
    echo "❌ SQL ОШИБКА: " . $conn->error . "\n";
  }

  // удалить после тестов
  // unlink('import.sql');
  // unlink(__FILE__);

  echo "🔄 ЗАМЕНА URL ...\n";

  $old = 'http://localhost:8082}';
  $new = 'https://okna.osmanovremzi.ru';

  // options (основные url)
  $conn->query("UPDATE wp_options SET option_value = '$new' WHERE option_name IN ('home', 'siteurl')");

  // посты (контент)
  $conn->query("UPDATE wp_posts SET post_content = REPLACE(post_content, '$old', '$new')");

  // мета (acf и прочее)
  $conn->query("UPDATE wp_postmeta SET meta_value = REPLACE(meta_value, '$old', '$new')");

  // guid (не критично, но обычно меняют)
  $conn->query("UPDATE wp_posts SET guid = REPLACE(guid, '$old', '$new')");

  echo "✅ URL ЗАМЕНЕН\n";
?>