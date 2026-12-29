#!/usr/bin/env python3
"""
Exporta el catálogo web (data.js) a un libro de Excel (.xlsx) formateado y a un CSV
100% compatibles con scripts/sync_sheet_to_data.ps1 ("00_Indice_General_de_Pruebas").

Uso:
    python3 scripts/export_catalog_to_excel.py
"""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path
from typing import Any

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT_DIR / "data.js"
XLSX_OUT_PATH = ROOT_DIR / "Repositorio_Pruebas_Psicologicas_Peru.xlsx"
CSV_OUT_PATH = ROOT_DIR / "00_Indice_General_de_Pruebas.csv"

SHEET_HEADERS = [
    "ID",
    "Nombre",
    "Sigla",
    "Dominio",
    "Uso clínico / diagnóstico",
    "Constructo",
    "Rango de edad",
    "Autores",
    "Año original",
    "Adaptación Perú (autores, año)",
    "N.º ítems",
    "Tiempo (min)",
    "Aplicación (individual/colectiva)",
    "Nivel del aplicador (A/B/C)",
    "Tipo de licencia",
    "Tipo de permiso",
    "Contacto / Portal de autorización",
    "Confiabilidad",
    "Validez",
    "Baremos (muestra, año)",
    "Vigencia baremos",
    "Estado (libre/adquirida/pendiente)",
    "Carpeta",
    "Enlace",
    "Revisiones sistemáticas / Metaanálisis vinculados",
    "Última revisión",
    "Observaciones",
]

DOMAIN_ORDER = [
    "Emocional/Clínico",
    "Bienestar psicológico",
    "Organizacional / Académico",
    "Personalidad",
    "Pareja / Amor e infidelidad",
    "Familia",
    "Cognitiva",
    "Neuropsicológica",
    "Adicciones / Conductas de riesgo",
    "Forense / Riesgo de violencia",
    "Tecnología / IA",
    "Inteligencia",
    "Diversidad sexual y LGBTIQ+",
]

USO_ORDER = [
    "Tamizaje / Cribado clínico",
    "Diagnóstico / Apoyo clínico",
    "Evaluación normal (rasgos/adaptación)",
    "Solo investigación / Tamizaje grupal",
]


def load_catalog(path: Path) -> dict[str, Any]:
    raw = path.read_text(encoding="utf-8")
    body = re.sub(r"^\s*window\.PRUEBAS_CATALOG\s*=\s*", "", raw)
    body = re.sub(r";\s*$", "", body)
    return json.loads(body)


def format_revisiones(inst: dict[str, Any]) -> str:
    rev = inst.get("revisionesMeta")
    if isinstance(rev, dict):
        resumen = str(rev.get("resumen") or "").strip()
        refs = rev.get("referencias") or []
        if refs:
            ref_texts = []
            for r in refs:
                if isinstance(r, dict):
                    parts = [
                        str(r.get("autores") or "").strip(),
                        f"({r.get('anio')})" if r.get("anio") else "",
                        str(r.get("titulo") or "").strip(),
                        str(r.get("fuente") or "").strip(),
                        str(r.get("enlace") or "").strip(),
                    ]
                    ref_texts.append(" ".join(p for p in parts if p))
                elif r:
                    ref_texts.append(str(r).strip())
            if resumen and ref_texts:
                return f"{resumen} | Refs: " + " ; ".join(ref_texts)
            if ref_texts:
                return " ; ".join(ref_texts)
        return resumen
    return ""


def instrument_to_row(inst: dict[str, Any]) -> list[str]:
    return [
        str(inst.get("id") or ""),
        str(inst.get("nombre") or ""),
        str(inst.get("sigla") or ""),
        str(inst.get("dominio") or ""),
        str(inst.get("uso") or ""),
        str(inst.get("constructo") or ""),
        str(inst.get("rangoEdad") or ""),
        str(inst.get("autores") or ""),
        str(inst.get("anioOriginal") or ""),
        str(inst.get("adaptacionPeru") or ""),
        str(inst.get("numItems") or ""),
        str(inst.get("tiempo") or ""),
        str(inst.get("aplicacion") or ""),
        str(inst.get("nivel") or ""),
        str(inst.get("licencia") or ""),
        str(inst.get("permisoEtiqueta") or ""),
        str(inst.get("contactoPermiso") or ""),
        str(inst.get("confiabilidad") or ""),
        str(inst.get("validez") or ""),
        str(inst.get("baremos") or ""),
        str(inst.get("vigencia") or ""),
        str(inst.get("estado") or ""),
        str(inst.get("carpeta") or ""),
        str(inst.get("enlace") or ""),
        format_revisiones(inst),
        str(inst.get("ultimaRevision") or ""),
        str(inst.get("observaciones") or ""),
    ]


def write_csv(rows: list[list[str]], out_path: Path) -> None:
    with out_path.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh)
        writer.writerow(SHEET_HEADERS)
        writer.writerows(rows)


def style_sheet_header(ws, headers: list[str], fill_hex: str = "1E293B") -> None:
    header_fill = PatternFill(start_color=fill_hex, end_color=fill_hex, fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    thin = Side(border_style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    ws.row_dimensions[1].height = 30
    for col_idx, title in enumerate(headers, start=1):
        cell = ws.cell(row=1, column=col_idx, value=title)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border


def build_excel(catalog: dict[str, Any], instruments: list[dict[str, Any]], rows: list[list[str]], out_path: Path) -> None:
    wb = Workbook()

    # Palette & shared styles
    thin = Side(border_style="thin", color="E2E8F0")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)
    zebra_fill = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")
    white_fill = PatternFill(start_color="FFFFFF", end_color="FFFFFF", fill_type="solid")

    fill_libre = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
    fill_solicitud = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
    fill_editorial = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")

    fill_vigente = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
    fill_local = PatternFill(start_color="E0F2FE", end_color="E0F2FE", fill_type="solid")
    fill_alerta = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
    fill_desact = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")

    font_body = Font(name="Calibri", size=10, color="0F172A")
    font_bold = Font(name="Calibri", size=10, bold=True, color="0F172A")
    font_link = Font(name="Calibri", size=10, color="1D4ED8", underline="single")

    # =========================================================================
    # SHEET 1: 00_Indice_General_de_Pruebas (exact sync_sheet_to_data.ps1 schema)
    # =========================================================================
    ws1 = wb.active
    ws1.title = "00_Indice_General_de_Pruebas"
    ws1.views.sheetView[0].showGridLines = True
    style_sheet_header(ws1, SHEET_HEADERS, fill_hex="1E293B")

    for r_idx, (inst, row_vals) in enumerate(zip(instruments, rows), start=2):
        base_fill = zebra_fill if r_idx % 2 == 0 else white_fill
        ws1.row_dimensions[r_idx].height = 38
        for c_idx, val in enumerate(row_vals, start=1):
            cell = ws1.cell(row=r_idx, column=c_idx, value=val)
            cell.font = font_bold if c_idx in (1, 3) else font_body
            cell.fill = base_fill
            cell.border = border
            cell.alignment = Alignment(
                horizontal="center" if c_idx in (1, 9, 12, 14, 22, 26) else "left",
                vertical="top",
                wrap_text=True,
            )

            # Semantic highlights on Tipo de permiso (col 16)
            if c_idx == 16:
                tp = inst.get("tipoPermiso", "")
                if tp == "libre_directo":
                    cell.fill = fill_libre
                elif tp == "solicitud_autor":
                    cell.fill = fill_solicitud
                else:
                    cell.fill = fill_editorial
                cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

            # Semantic highlights on Vigencia baremos (col 21)
            elif c_idx == 21:
                vb = inst.get("vigenciaBucket", "")
                if vb == "vigente":
                    cell.fill = fill_vigente
                elif vb == "local_tesis":
                    cell.fill = fill_local
                elif vb in ("por_actualizar", "sin_baremos"):
                    cell.fill = fill_alerta
                elif vb == "desactualizado":
                    cell.fill = fill_desact

            # Clickable hyperlink on Enlace (col 24)
            elif c_idx == 24 and val.startswith(("https://", "http://")):
                cell.hyperlink = val
                cell.font = font_link

    col_widths_s1 = {
        1: 9,   # ID
        2: 36,  # Nombre
        3: 18,  # Sigla
        4: 26,  # Dominio
        5: 26,  # Uso
        6: 36,  # Constructo
        7: 22,  # Rango edad
        8: 26,  # Autores
        9: 11,  # Año
        10: 42, # Adaptación Perú
        11: 18, # N.º ítems
        12: 12, # Tiempo
        13: 16, # Aplicación
        14: 12, # Nivel
        15: 26, # Tipo licencia
        16: 18, # Tipo permiso
        17: 40, # Contacto permiso
        18: 36, # Confiabilidad
        19: 40, # Validez
        20: 36, # Baremos
        21: 24, # Vigencia
        22: 14, # Estado
        23: 20, # Carpeta
        24: 38, # Enlace
        25: 38, # Revisiones meta
        26: 14, # Última revisión
        27: 40, # Observaciones
    }
    for col_idx, width in col_widths_s1.items():
        ws1.column_dimensions[get_column_letter(col_idx)].width = width

    last_row = len(rows) + 1
    ws1.freeze_panes = "D2"
    ws1.auto_filter.ref = f"A1:{get_column_letter(len(SHEET_HEADERS))}{last_row}"

    # =========================================================================
    # SHEET 2: 01_Resumen_por_Dominio (live Excel formulas)
    # =========================================================================
    ws2 = wb.create_sheet(title="01_Resumen_por_Dominio")
    ws2.views.sheetView[0].showGridLines = True

    title_fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    sub_fill = PatternFill(start_color="334155", end_color="334155", fill_type="solid")
    total_fill = PatternFill(start_color="E2E8F0", end_color="E2E8F0", fill_type="solid")
    kpi_fill = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid")

    ws2.merge_cells("A1:G1")
    ws2["A1"] = "Repositorio de Pruebas Psicológicas — Perú | Resumen Ejecutivo"
    ws2["A1"].font = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
    ws2["A1"].fill = title_fill
    ws2["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws2.row_dimensions[1].height = 34

    ws2.merge_cells("A2:G2")
    ws2["A2"] = f"Fuente: {catalog.get('source', 'Repositorio Perú')} | Generado automáticamente desde data.js"
    ws2["A2"].font = Font(name="Calibri", size=10, italic=True, color="475569")
    ws2.row_dimensions[2].height = 20

    # KPI summary block (rows 4-5)
    s1_ref = "'00_Indice_General_de_Pruebas'"
    kpis = [
        ("Total instrumentos", f"=COUNTA({s1_ref}!A2:A{last_row})"),
        ("Libre directo", f'=COUNTIF({s1_ref}!P2:P{last_row},"Libre directo")'),
        ("Solicitud al autor", f'=COUNTIF({s1_ref}!P2:P{last_row},"Solicitud al autor")'),
        ("Licencia editorial", f'=COUNTIF({s1_ref}!P2:P{last_row},"Licencia editorial*")'),
        ("Con enlace HTTPS", f'=COUNTIF({s1_ref}!X2:X{last_row},"https://*")'),
        ("Vigentes (Perú)", f'=COUNTIF({s1_ref}!U2:U{last_row},"Vigente*")'),
        (
            "Con Quechua/Aymara",
            f'=COUNTIF({s1_ref}!J2:J{last_row},"*quechua*")+COUNTIF({s1_ref}!J2:J{last_row},"*aymara*")-COUNTIFS({s1_ref}!J2:J{last_row},"*quechua*",{s1_ref}!J2:J{last_row},"*aymara*")',
        ),
    ]
    ws2.row_dimensions[4].height = 22
    ws2.row_dimensions[5].height = 28
    for idx, (label, formula) in enumerate(kpis, start=1):
        c_lbl = ws2.cell(row=4, column=idx, value=label)
        c_lbl.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        c_lbl.fill = sub_fill
        c_lbl.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c_lbl.border = border

        c_val = ws2.cell(row=5, column=idx, value=formula)
        c_val.font = Font(name="Calibri", size=13, bold=True, color="1E3A8A")
        c_val.fill = kpi_fill
        c_val.alignment = Alignment(horizontal="center", vertical="center")
        c_val.border = border
        c_val.number_format = "#,##0"

    # Domain breakdown table (starts row 7)
    dom_headers = [
        "Dominio psicológico",
        "Total",
        "% del catálogo",
        "Libre directo",
        "Solicitud al autor",
        "Licencia editorial",
        "Con enlace HTTPS",
    ]
    ws2.row_dimensions[7].height = 26
    for idx, h in enumerate(dom_headers, start=1):
        cell = ws2.cell(row=7, column=idx, value=h)
        cell.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
        cell.alignment = Alignment(horizontal="center" if idx > 1 else "left", vertical="center", wrap_text=True)
        cell.border = border

    dom_start = 8
    for offset, dom in enumerate(DOMAIN_ORDER):
        r = dom_start + offset
        ws2.row_dimensions[r].height = 22
        row_fill = zebra_fill if r % 2 == 0 else white_fill
        vals = [
            dom,
            f'=COUNTIF({s1_ref}!$D$2:$D${last_row},A{r})',
            f"=IF($B${dom_start + len(DOMAIN_ORDER)}>0,B{r}/$B${dom_start + len(DOMAIN_ORDER)},0)",
            f'=COUNTIFS({s1_ref}!$D$2:$D${last_row},A{r},{s1_ref}!$P$2:$P${last_row},"Libre directo")',
            f'=COUNTIFS({s1_ref}!$D$2:$D${last_row},A{r},{s1_ref}!$P$2:$P${last_row},"Solicitud al autor")',
            f'=COUNTIFS({s1_ref}!$D$2:$D${last_row},A{r},{s1_ref}!$P$2:$P${last_row},"Licencia editorial*")',
            f'=COUNTIFS({s1_ref}!$D$2:$D${last_row},A{r},{s1_ref}!$X$2:$X${last_row},"https://*")',
        ]
        for idx, val in enumerate(vals, start=1):
            c = ws2.cell(row=r, column=idx, value=val)
            c.font = font_bold if idx in (1, 2) else font_body
            c.fill = row_fill
            c.border = border
            c.alignment = Alignment(horizontal="left" if idx == 1 else "center", vertical="center")
            if idx == 3:
                c.number_format = "0.0%"
            elif idx >= 2:
                c.number_format = "#,##0"

    dom_total_row = dom_start + len(DOMAIN_ORDER)
    ws2.row_dimensions[dom_total_row].height = 24
    tot_vals = [
        "TOTAL GENERAL",
        f"=SUM(B{dom_start}:B{dom_total_row - 1})",
        f"=SUM(C{dom_start}:C{dom_total_row - 1})",
        f"=SUM(D{dom_start}:D{dom_total_row - 1})",
        f"=SUM(E{dom_start}:E{dom_total_row - 1})",
        f"=SUM(F{dom_start}:F{dom_total_row - 1})",
        f"=SUM(G{dom_start}:G{dom_total_row - 1})",
    ]
    for idx, val in enumerate(tot_vals, start=1):
        c = ws2.cell(row=dom_total_row, column=idx, value=val)
        c.font = font_bold
        c.fill = total_fill
        c.border = border
        c.alignment = Alignment(horizontal="left" if idx == 1 else "center", vertical="center")
        if idx == 3:
            c.number_format = "0.0%"
        elif idx >= 2:
            c.number_format = "#,##0"

    # Clinical/diagnostic use breakdown (starts 3 rows below domain table)
    uso_header_row = dom_total_row + 3
    ws2.row_dimensions[uso_header_row].height = 25
    uso_headers = ["Uso clínico / diagnóstico", "Total", "% del catálogo"]
    for idx, h in enumerate(uso_headers, start=1):
        c = ws2.cell(row=uso_header_row, column=idx, value=h)
        c.font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
        c.fill = sub_fill
        c.alignment = Alignment(horizontal="left" if idx == 1 else "center", vertical="center")
        c.border = border

    uso_start = uso_header_row + 1
    for offset, uso in enumerate(USO_ORDER):
        r = uso_start + offset
        ws2.row_dimensions[r].height = 22
        row_fill = zebra_fill if r % 2 == 0 else white_fill
        uvals = [
            uso,
            f'=COUNTIF({s1_ref}!$E$2:$E${last_row},A{r})',
            f"=IF($B${dom_total_row}>0,B{r}/$B${dom_total_row},0)",
        ]
        for idx, val in enumerate(uvals, start=1):
            c = ws2.cell(row=r, column=idx, value=val)
            c.font = font_bold if idx == 1 else font_body
            c.fill = row_fill
            c.border = border
            c.alignment = Alignment(horizontal="left" if idx == 1 else "center", vertical="center")
            if idx == 3:
                c.number_format = "0.0%"
            elif idx == 2:
                c.number_format = "#,##0"

    uso_total_row = uso_start + len(USO_ORDER)
    ws2.row_dimensions[uso_total_row].height = 24
    uso_tot_vals = [
        "TOTAL GENERAL",
        f"=SUM(B{uso_start}:B{uso_total_row - 1})",
        f"=SUM(C{uso_start}:C{uso_total_row - 1})",
    ]
    for idx, val in enumerate(uso_tot_vals, start=1):
        c = ws2.cell(row=uso_total_row, column=idx, value=val)
        c.font = font_bold
        c.fill = total_fill
        c.border = border
        c.alignment = Alignment(horizontal="left" if idx == 1 else "center", vertical="center")
        if idx == 3:
            c.number_format = "0.0%"
        elif idx == 2:
            c.number_format = "#,##0"

    for col_idx, width in {1: 36, 2: 18, 3: 18, 4: 18, 5: 18, 6: 18, 7: 20}.items():
        ws2.column_dimensions[get_column_letter(col_idx)].width = width

    # =========================================================================
    # SHEET 3: 02_Permisos_y_Contactos (all permission-requiring instruments)
    # =========================================================================
    ws3 = wb.create_sheet(title="02_Permisos_y_Contactos")
    ws3.views.sheetView[0].showGridLines = True
    perm_headers = [
        "ID",
        "Sigla",
        "Nombre",
        "Dominio",
        "Tipo de permiso",
        "Tipo de licencia",
        "Autores",
        "Contacto / Portal de autorización",
        "Enlace de referencia",
    ]
    style_sheet_header(ws3, perm_headers, fill_hex="312E81")

    perm_insts = [i for i in instruments if i.get("tipoPermiso") != "libre_directo"]
    url_re = re.compile(r"https?://[^\s|;,)<>\"']+")
    for r_idx, inst in enumerate(perm_insts, start=2):
        ws3.row_dimensions[r_idx].height = 36
        base_fill = zebra_fill if r_idx % 2 == 0 else white_fill
        contacto = str(inst.get("contactoPermiso") or "")
        enlace = str(inst.get("enlace") or "")
        pvals = [
            str(inst.get("id") or ""),
            str(inst.get("sigla") or ""),
            str(inst.get("nombre") or ""),
            str(inst.get("dominio") or ""),
            str(inst.get("permisoEtiqueta") or ""),
            str(inst.get("licencia") or ""),
            str(inst.get("autores") or ""),
            contacto,
            enlace,
        ]
        for c_idx, val in enumerate(pvals, start=1):
            c = ws3.cell(row=r_idx, column=c_idx, value=val)
            c.font = font_bold if c_idx in (1, 2) else font_body
            c.fill = base_fill
            c.border = border
            c.alignment = Alignment(
                horizontal="center" if c_idx in (1, 5) else "left",
                vertical="top",
                wrap_text=True,
            )
            if c_idx == 5:
                c.fill = fill_solicitud if inst.get("tipoPermiso") == "solicitud_autor" else fill_editorial
                c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            elif c_idx == 8:
                m = url_re.search(val)
                if m:
                    c.hyperlink = m.group(0).rstrip(".")
                    c.font = font_link
            elif c_idx == 9 and val.startswith(("https://", "http://")):
                c.hyperlink = val
                c.font = font_link

    for col_idx, width in {1: 9, 2: 18, 3: 38, 4: 26, 5: 19, 6: 30, 7: 28, 8: 52, 9: 38}.items():
        ws3.column_dimensions[get_column_letter(col_idx)].width = width

    ws3.freeze_panes = "C2"
    ws3.auto_filter.ref = f"A1:I{len(perm_insts) + 1}"

    wb.save(out_path)


def main() -> None:
    catalog = load_catalog(DATA_JS_PATH)
    instruments_dict = catalog.get("instruments", {})
    instruments = list(instruments_dict.values())
    rows = [instrument_to_row(inst) for inst in instruments]

    write_csv(rows, CSV_OUT_PATH)
    build_excel(catalog, instruments, rows, XLSX_OUT_PATH)

    perm_count = sum(1 for i in instruments if i.get("tipoPermiso") != "libre_directo")
    print(
        f"Exportación completada: {len(instruments)} instrumentos | "
        f"{perm_count} con permiso/licencia -> {XLSX_OUT_PATH.name} y {CSV_OUT_PATH.name}"
    )


if __name__ == "__main__":
    main()
