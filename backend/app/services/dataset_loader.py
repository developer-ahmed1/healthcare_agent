import ast
from functools import lru_cache
from typing import Any, List

import pandas as pd

from app.core.config import settings
from app.models.schemas import FacilityRecord


def _safe_list(value: Any) -> List[str]:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return []
    if isinstance(value, list):
        return [str(v).strip() for v in value if str(v).strip()]
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return []
        try:
            parsed = ast.literal_eval(text)
            if isinstance(parsed, list):
                return [str(v).strip() for v in parsed if str(v).strip()]
        except (ValueError, SyntaxError):
            pass
        return [text]
    return [str(value)]


@lru_cache(maxsize=1)
def load_facilities() -> List[FacilityRecord]:
    if settings.dataset_path.lower().endswith(".csv"):
        df = pd.read_csv(settings.dataset_path)
    else:
        df = pd.read_excel(settings.dataset_path)
    records: List[FacilityRecord] = []
    for idx, row in df.iterrows():
        records.append(
            FacilityRecord(
                facility_id=f"vf-{idx}",
                name=str(row.get("name", "")),
                city=_none_if_nan(row.get("address_city")),
                state=_none_if_nan(row.get("address_stateOrRegion")),
                postcode=str(row.get("address_zipOrPostcode", "")) if not pd.isna(row.get("address_zipOrPostcode")) else None,
                facility_type=_none_if_nan(row.get("facilityTypeId")),
                description=_none_if_nan(row.get("description")),
                specialties=_safe_list(row.get("specialties")),
                procedures=_safe_list(row.get("procedure")),
                equipment=_safe_list(row.get("equipment")),
                capabilities=_safe_list(row.get("capability")),
                number_doctors=float(row.get("numberDoctors")) if not pd.isna(row.get("numberDoctors")) else None,
                latitude=float(row.get("latitude")) if not pd.isna(row.get("latitude")) else None,
                longitude=float(row.get("longitude")) if not pd.isna(row.get("longitude")) else None,
            )
        )
    return records


def _none_if_nan(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, float) and pd.isna(value):
        return None
    return str(value)
