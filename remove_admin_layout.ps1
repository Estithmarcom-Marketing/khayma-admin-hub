cd "d:\My Projects\working\khayma-admin-hub"
$modified = @()
$files = @(Get-ChildItem -Path "src/pages" -Recurse -Filter "*.tsx" | Where-Object { (Get-Content $_.FullName -ErrorAction SilentlyContinue | Select-String "AdminLayout" -Quiet) })

foreach ($file in $files) {
  $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
  if (-not $content) { continue }
  
  $originalContent = $content
  
  # Remove import statement
  $content = $content -replace 'import\s*\{[^}]*AdminLayout[^}]*\}\s*from\s*[''"]@/layouts/AdminLayout[''"];\s*[\r\n]+', ""
  
  # Remove opening tag
  $content = $content -replace '<AdminLayout\s+[^>]*>\s*[\r\n]*', ""
  
  # Remove closing tag
  $content = $content -replace '\s*</AdminLayout>\s*', ""
  
  if ($originalContent -ne $content) {
    Set-Content -Path $file.FullName -Value $content -ErrorAction SilentlyContinue
    $modified += $file.Name
  }
}

Write-Output "=== AdminLayout Removal Summary ==="
Write-Output "Files modified: $($modified.Count)"
Write-Output ""
$modified | ForEach-Object { Write-Output "  ? $_" }
