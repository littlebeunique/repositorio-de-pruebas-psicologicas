param(
    [Parameter(Mandatory = $true)]
    [string]$CsvPath,
    [string]$OutputJsPath = "C:\Users\me\.gemini\antigravity\scratch\selector-pruebas-mvp\data.js"
)

# Regenera data.js a partir del CSV exportado de "00_Indice_General_de_Pruebas" (Google Sheets -> Archivo -> Descargar -> CSV).
# Uso:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync_sheet_to_data.ps1 -CsvPath "00_Indice_General_de_Pruebas.csv"

function Infer-Ages([string]$txt) {
    $t = $txt.ToLower()
    $ages = @()
    if ($t -match "niñ|infant|escolar|primari|4-|5-|6-|7-|8-|16-30 mes") { $ages += "ninos" }
    if ($t -match "adolesc|secundari|12-17|13-|14-|15-|16-|17") { $ages += "adolescentes" }
    if ($t -match "j[oó]ven|universit|18-|adulto") { $ages += "jovenes" }
    if ($t -match "adult") { $ages += "adultos" }
    if ($t -match "mayor|geri[aá]tr|60\+|65\+|80|85|89") { $ages += "adultos_mayores" }
    if ($ages.Count -eq 0) { $ages = @("jovenes", "adultos") }
    return ($ages | Select-Object -Unique)
}

function Infer-TimeBucket([string]$tiempo) {
    $m = [regex]::Matches($tiempo, '\d+')
    if ($m.Count -eq 0) { return "breve" }
    $max = ($m | ForEach-Object { [int]$_.Value } | Measure-Object -Maximum).Maximum
    if ($max -le 10) { return "breve" }
    if ($max -le 25) { return "moderado" }
    return "extenso"
}

function Infer-VigenciaBucket([string]$vig) {
    $t = $vig.ToLower()
    if ($t -match "sin baremo|extranjer") { return "sin_baremos" }
    if ($t -match "desactualiz") { return "desactualizado" }
    if ($t -match "por actualizar|alerta") { return "por_actualizar" }
    if ($t -match "tesis|local") { return "local_tesis" }
    return "vigente"
}

function Infer-TipoPermiso([string]$etiqueta, [string]$estado) {
    $t = $etiqueta.ToLower()
    if ($t -match "solicitud|autor") { return "solicitud_autor" }
    if ($t -match "licencia|editorial|comercial") { return "licencia_editorial" }
    if ($t -match "libre") { return "libre_directo" }
    if ($estado -eq "libre") { return "libre_directo" }
    return "licencia_editorial"
}

$rows = Import-Csv -Path $CsvPath -Encoding UTF8
$instruments = [ordered]@{}

foreach ($r in $rows) {
    $id = ($r.ID).Trim()
    if (-not $id -or -not ($id -match '^P\d+')) { continue }

    $permisoEtiqueta = if ($r."Tipo de permiso") { $r."Tipo de permiso" } else { if ($r."Estado (libre/adquirida/pendiente)" -eq "libre") { "Libre directo" } else { "Licencia editorial" } }
    $revRaw = "$($r.'Revisiones sistemáticas / Metaanálisis vinculados')"
    $revEstado = if ($revRaw -and ($revRaw -notmatch "Sin metaanálisis ni revisión")) { "con_evidencia" } else { "sin_sintesis_peru" }

    $instruments[$id] = [ordered]@{
        id              = $id
        nombre          = "$($r.Nombre)"
        sigla           = "$($r.Sigla)"
        constructo      = "$($r.Constructo)"
        rangoEdad       = "$($r.'Rango de edad')"
        edades          = @(Infer-Ages "$($r.'Rango de edad')")
        autores         = "$($r.Autores)"
        anioOriginal    = "$($r.'Año original')"
        adaptacionPeru  = "$($r.'Adaptación Perú (autores, año)')"
        numItems        = "$($r.'N.º ítems')"
        tiempo          = "$($r.'Tiempo (min)')"
        tiempoBucket    = Infer-TimeBucket "$($r.'Tiempo (min)')"
        aplicacion      = "$($r.'Aplicación (individual/colectiva)')"
        nivel           = "$($r.'Nivel del aplicador (A/B/C)')"
        licencia        = "$($r.'Tipo de licencia')"
        confiabilidad   = "$($r.Confiabilidad)"
        validez         = "$($r.Validez)"
        baremos         = "$($r.'Baremos (muestra, año)')"
        vigencia        = "$($r.'Vigencia baremos')"
        vigenciaBucket  = Infer-VigenciaBucket "$($r.'Vigencia baremos')"
        estado          = "$($r.'Estado (libre/adquirida/pendiente)')"
        carpeta         = "$($r.Carpeta)"
        enlace          = "$($r.Enlace)"
        ultimaRevision  = "$($r.'Última revisión')"
        observaciones   = "$($r.Observaciones)"
        dominio         = "$($r.Dominio)"
        uso             = "$($r.'Uso clínico / diagnóstico')"
        revisionesMeta  = [ordered]@{
            estado      = $revEstado
            resumen     = $revRaw
            referencias = @()
        }
        tipoPermiso     = Infer-TipoPermiso $permisoEtiqueta "$($r.'Estado (libre/adquirida/pendiente)')"
        permisoEtiqueta = $permisoEtiqueta
        contactoPermiso = "$($r.'Contacto / Portal de autorización')"
    }
}

$catalog = [ordered]@{
    source      = "Repositorio de Pruebas Psicológicas — Perú"
    updatedAt   = (Get-Date -Format "yyyy-MM-dd")
    instruments = $instruments
}

$json = $catalog | ConvertTo-Json -Depth 12
[System.IO.File]::WriteAllText($OutputJsPath, "window.PRUEBAS_CATALOG = $json;", [System.Text.UTF8Encoding]::new($false))
Write-Output "Regenerated $OutputJsPath with $($instruments.Count) instruments."
