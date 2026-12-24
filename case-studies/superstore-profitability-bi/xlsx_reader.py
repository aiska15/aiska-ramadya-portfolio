"""Lightweight, zero-external-dependency XLSX reader using Python stdlib.

Maps every cell by its explicit Excel column letter (e.g. 'A', 'B', ..., 'AA')
rather than positional XML order so sparse rows with blank cells (such as
missing postal codes) never shift subsequent columns.
"""

from __future__ import annotations

import datetime
import re
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Dict, List, Optional

MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
NS = {"m": MAIN_NS}
COL_RE = re.compile(r"^([A-Z]+)")
EXCEL_EPOCH = datetime.date(1899, 12, 30)


def _col_to_index(col_letters: str) -> int:
    idx = 0
    for ch in col_letters:
        idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return idx


def excel_serial_to_date(val: Optional[str]) -> Optional[datetime.date]:
    """Convert an Excel serial date number or ISO date string to datetime.date."""
    if val is None or str(val).strip() == "":
        return None
    text = str(val).strip()
    if "-" in text and len(text) >= 10:
        return datetime.date.fromisoformat(text[:10])
    return EXCEL_EPOCH + datetime.timedelta(days=int(round(float(text))))


def read_xlsx_sheets(path: str | Path) -> Dict[str, List[Dict[str, Optional[str]]]]:
    """Parse all worksheets in an .xlsx file into {sheet_name: [row_dict, ...]}."""
    result: Dict[str, List[Dict[str, Optional[str]]]] = {}
    with zipfile.ZipFile(path) as xz:
        names = set(xz.namelist())

        shared_strings: List[str] = []
        if "xl/sharedStrings.xml" in names:
            ss_root = ET.fromstring(xz.read("xl/sharedStrings.xml"))
            for si in ss_root.findall("m:si", NS):
                shared_strings.append("".join(t.text or "" for t in si.findall(".//m:t", NS)))

        # Map relationship IDs to worksheet paths
        rels_map: Dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in names:
            rels_root = ET.fromstring(xz.read("xl/_rels/workbook.xml.rels"))
            for rel in rels_root.findall(f"{{{PKG_REL_NS}}}Relationship"):
                target = rel.attrib["Target"].lstrip("/")
                if not target.startswith("xl/"):
                    target = f"xl/{target}"
                rels_map[rel.attrib["Id"]] = target

        wb_root = ET.fromstring(xz.read("xl/workbook.xml"))
        for idx, sheet in enumerate(wb_root.findall(".//m:sheet", NS), start=1):
            sheet_name = sheet.attrib["name"]
            rid = sheet.attrib.get(f"{{{REL_NS}}}id")
            sheet_path = rels_map.get(rid, f"xl/worksheets/sheet{idx}.xml")
            if sheet_path not in names:
                continue

            sroot = ET.fromstring(xz.read(sheet_path))
            rows = sroot.findall(".//m:sheetData/m:row", NS)
            if not rows:
                result[sheet_name] = []
                continue

            def extract_row_map(row_elem: ET.Element) -> Dict[str, Optional[str]]:
                row_map: Dict[str, Optional[str]] = {}
                for cell in row_elem.findall("m:c", NS):
                    ref = cell.attrib.get("r", "")
                    m = COL_RE.match(ref)
                    if not m:
                        continue
                    col = m.group(1)
                    ctype = cell.attrib.get("t")
                    if ctype == "inlineStr":
                        text = "".join(t.text or "" for t in cell.findall(".//m:t", NS))
                        row_map[col] = text
                    else:
                        v = cell.find("m:v", NS)
                        if v is None or v.text is None:
                            row_map[col] = None
                        elif ctype == "s":
                            row_map[col] = shared_strings[int(v.text)]
                        else:
                            row_map[col] = v.text
                return row_map

            header_map = extract_row_map(rows[0])
            ordered_cols = sorted(header_map.keys(), key=_col_to_index)
            headers = {col: (header_map[col] or f"Col_{col}").strip() for col in ordered_cols}

            records: List[Dict[str, Optional[str]]] = []
            for row_elem in rows[1:]:
                rmap = extract_row_map(row_elem)
                if not any(v is not None and str(v).strip() != "" for v in rmap.values()):
                    continue
                rec = {headers[col]: rmap.get(col) for col in ordered_cols}
                records.append(rec)

            result[sheet_name] = records

    return result
