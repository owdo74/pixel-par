# Generates the Crazy Golf Mastery app icons from a 16x16 pixel-art design.
# Run from the project folder:   powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
# Edit $art below to redesign the icon (each row must be 16 characters).

Add-Type -AssemblyName System.Drawing

$art = @(
  "................",
  ".TTTTTTTTTTTTTT.",
  ".TggggggggPRRgT.",
  ".TggggggggPRRRT.",
  ".TGGGGGGGGPRRGT.",
  ".TGGGGGGGGPGGGT.",
  ".TgggggggkPkggT.",
  ".TggggggggkgggT.",
  ".TGGGGGGGGGGGGT.",
  ".TGGGGGGGGGGGGT.",
  ".TggggggggggggT.",
  ".TgggWWgggggggT.",
  ".TGGWWWwGGGGGGT.",
  ".TGGGWwGGGGGGGT.",
  ".DDDDDDDDDDDDDD.",
  "................"
)

# (case-sensitive dictionary: 'g' and 'G' are different colours)
$palette = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([StringComparer]::Ordinal)
$palette['.'] = '#223744'   # background
$palette['T'] = '#e6d3a3'   # wall
$palette['D'] = '#9c7a4c'   # wall shadow
$palette['g'] = '#63c74d'   # grass light
$palette['G'] = '#58b845'   # grass dark
$palette['k'] = '#050806'   # cup
$palette['P'] = '#ffffff'   # flag pole
$palette['R'] = '#ff4d4d'   # flag
$palette['W'] = '#ffffff'   # ball
$palette['w'] = '#cfd8dc'   # ball shade

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'icons'
New-Item -ItemType Directory -Force $outDir | Out-Null

function New-Icon([int]$size, [int]$px, [string]$name) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml($palette['.']))
  $off = [int](($size - 16 * $px) / 2)
  for ($r = 0; $r -lt 16; $r++) {
    for ($c = 0; $c -lt 16; $c++) {
      $ch = [string]$art[$r][$c]
      if ($ch -eq '.') { continue }
      $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($palette[$ch]))
      $g.FillRectangle($brush, $off + $c * $px, $off + $r * $px, $px, $px)
      $brush.Dispose()
    }
  }
  $g.Dispose()
  $path = Join-Path $outDir $name
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  "wrote $path"
}

New-Icon 512 32 'icon-512.png'
New-Icon 192 12 'icon-192.png'
New-Icon 512 22 'icon-maskable-512.png'   # art kept inside the 80% "safe zone" for Android's shaped icons
New-Icon 192 8  'icon-maskable-192.png'
New-Icon 180 11 'apple-touch-icon.png'
New-Icon 32  2  'favicon-32.png'
